import { LOCALES, LOCALE_NAMES } from '../model/i18n';
import type { LocaleId } from '../model/i18n';
import { routeHref } from '../model/route';
import { h } from './dom';
import { getLocale, setLocale, t } from './locale';
import { THEMES, getTheme, onThemeChange, setTheme } from './theme';
import type { Theme } from './theme';

function labelled(text: string, control: HTMLElement): HTMLLabelElement {
  return h('label', { class: 'setting' }, h('span', { textContent: text }), control);
}

/** App header: title link, Locale switcher and theme switcher; also the skip link. */
export function renderHeader(): HTMLElement {
  const language = h(
    'select',
    {},
    ...LOCALES.map((id) => h('option', { value: id, textContent: LOCALE_NAMES[id] })),
  );
  language.value = getLocale();
  language.addEventListener('change', () => setLocale(language.value as LocaleId));

  const theme = h(
    'select',
    {},
    ...THEMES.map((id) => h('option', { value: id, textContent: t(`theme.${id}`) })),
  );
  theme.value = getTheme();
  theme.addEventListener('change', () => setTheme(theme.value as Theme));
  onThemeChange((next) => (theme.value = next));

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
    h(
      'div',
      { class: 'settings' },
      labelled(t('lang.label'), language),
      labelled(t('theme.label'), theme),
      h('a', {
        class: 'setting',
        href: routeHref({ page: 'settings' }),
        textContent: t('settings.link'),
      }),
    ),
  );
}
