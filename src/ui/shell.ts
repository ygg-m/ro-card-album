import { h } from './dom';
import { t } from './locale';

/** Sidebar header: the title link, and the skip link for keyboard users. */
export function renderHeader(): HTMLElement {
  const skip = h('a', { class: 'skip', href: '#/', textContent: t('skip.toCards') });
  skip.addEventListener('click', (event) => {
    event.preventDefault();
    document.querySelector<HTMLElement>('.cell[tabindex="0"], .cell')?.focus();
  });

  return h(
    'header',
    { class: 'app-header' },
    skip,
    h('a', { class: 'brand', href: '#/', textContent: t('app.title') }),
  );
}
