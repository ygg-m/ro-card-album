import { stepAvailability, stepIndex } from '../model/stepper';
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
        const next = stepIndex(control.selectedIndex, delta, control.options.length);
        if (next === null) return;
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
      const { prev, next } = stepAvailability(control.selectedIndex, control.options.length);
      minus.disabled = control.disabled || !prev;
      plus.disabled = control.disabled || !next;
    } else {
      minus.disabled = control.disabled || Number(control.value) <= Number(control.min);
      plus.disabled = control.disabled || Number(control.value) >= Number(control.max);
    }
  };
  control.addEventListener(isSelect ? 'change' : 'input', refresh);
  refresh();

  return { element: h('div', { class: 'value-stepper' }, minus, control, plus), refresh };
}
