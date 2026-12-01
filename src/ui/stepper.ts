import { h } from './dom';
import { t } from './locale';

/**
 * Wrap a slider or dropdown with "−" and "+" buttons on either side. The buttons move the value
 * one step and fire the control's own event, so existing listeners keep working. Call `refresh`
 * after changing the value from code, so the buttons disable at either end.
 */
export function withStepper(control: HTMLInputElement | HTMLSelectElement): {
  element: HTMLElement;
  refresh: () => void;
} {
  const isSelect = control instanceof HTMLSelectElement;
  const button = (label: string, delta: number): HTMLButtonElement => {
    const b = h('button', {
      type: 'button',
      class: delta < 0 ? 'step-btn step-prev' : 'step-btn step-next',
      title: label,
      ariaLabel: label,
    });
    b.addEventListener('click', () => {
      if (isSelect) {
        const next = control.selectedIndex + delta;
        if (next < 0 || next >= control.options.length) return;
        control.selectedIndex = next;
        control.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        if (delta < 0) control.stepDown();
        else control.stepUp();
        control.dispatchEvent(new Event('input', { bubbles: true }));
      }
      refresh();
    });
    return b;
  };
  const minus = button(t('stepper.decrease'), -1);
  const plus = button(t('stepper.increase'), 1);

  const refresh = (): void => {
    if (isSelect) {
      minus.disabled = control.disabled || control.selectedIndex <= 0;
      plus.disabled = control.disabled || control.selectedIndex >= control.options.length - 1;
    } else {
      minus.disabled = control.disabled || Number(control.value) <= Number(control.min);
      plus.disabled = control.disabled || Number(control.value) >= Number(control.max);
    }
  };
  control.addEventListener(isSelect ? 'change' : 'input', refresh);
  refresh();

  return { element: h('div', { class: 'value-stepper' }, minus, control, plus), refresh };
}
