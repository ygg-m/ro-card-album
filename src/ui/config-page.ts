import {
  ALBUM_CARD_SIZES,
  DEFAULT_CONFIG,
  DETAIL_CARD_SIZES,
  FILTERS_MODES,
} from '../model/config';
import type { Config } from '../model/config';
import { LOCALES, LOCALE_NAMES } from '../model/i18n';
import type { LocaleId } from '../model/i18n';
import { routeHref } from '../model/route';
import { getConfig, setConfig } from './config';
import { STAGE_HEIGHT, STAGE_WIDTH, buildPreview } from './config-preview';
import type { SettingId } from './config-preview';
import { h } from './dom';
import { getLocale, setLocale, t } from './locale';
import { THEMES, getTheme, setTheme } from './theme';
import type { Theme } from './theme';

interface Setting {
  id: SettingId;
  group: string;
  label: string;
  hint: string;
  options: { value: string; label: string }[];
  get: () => string;
  set: (value: string) => void;
  /** Absent when there is no single default (the Locale follows the browser). */
  defaultValue?: string;
}

const MAX_TABS = 8;

type ConfigSettingId = Exclude<SettingId, 'theme' | 'language'>;

function configSetting(
  id: ConfigSettingId,
  group: string,
  values: readonly string[],
  optionLabel: (value: string) => string,
): Setting {
  return {
    id,
    group,
    label: t(`setting.${id}.label`),
    hint: t(`setting.${id}.hint`),
    options: values.map((value) => ({ value, label: optionLabel(value) })),
    get: () => getConfig()[id],
    set: (value) => setConfig({ [id]: value } as Partial<Config>),
    defaultValue: DEFAULT_CONFIG[id],
  };
}

function settings(): Setting[] {
  const option = (value: string) => t(`option.${value}`);
  return [
    {
      id: 'theme',
      group: t('settings.group.appearance'),
      label: t('theme.label'),
      hint: t('setting.theme.hint'),
      options: THEMES.map((value) => ({ value, label: t(`theme.${value}`) })),
      get: getTheme,
      set: (value) => setTheme(value as Theme),
      defaultValue: 'auto',
    },
    {
      id: 'language',
      group: t('settings.group.appearance'),
      label: t('lang.label'),
      hint: t('setting.language.hint'),
      options: LOCALES.map((value) => ({ value, label: LOCALE_NAMES[value] })),
      get: getLocale,
      // Changing the Locale reloads the page, which comes back to this route.
      set: (value) => setLocale(value as LocaleId),
    },
    configSetting('albumCardSize', t('settings.group.album'), ALBUM_CARD_SIZES, option),
    configSetting('filters', t('settings.group.album'), FILTERS_MODES, option),
    configSetting('detailCardSize', t('settings.group.detail'), DETAIL_CARD_SIZES, option),
  ];
}

/** The settings page: rows on the left, a sticky live preview on the right. */
export function renderSettingsPage(): HTMLElement {
  const all = settings();
  const byId = new Map(all.map((s) => [s.id, s]));

  let changed: SettingId[] = []; // newest first; each gets a tab
  let selected: SettingId | undefined; // the last changed (or clicked) tab
  let hovered: SettingId | undefined;

  // --- preview panel --------------------------------------------------------
  const tabs = h('div', { class: 'cfg-tabs' });
  const viewport = h('div', { class: 'cfg-viewport' });
  const caption = h('p', { class: 'cfg-caption', ariaLive: 'polite' });
  const aside = h(
    'aside',
    { class: 'cfg-preview', ariaLabel: t('settings.previewTitle') },
    h('div', { class: 'cfg-preview-title', textContent: t('settings.previewTitle') }),
    tabs,
    viewport,
    caption,
  );

  function fit(): void {
    const stage = viewport.firstElementChild as HTMLElement | null;
    if (!stage) return;
    const scale = Math.max(0.2, viewport.clientWidth / STAGE_WIDTH);
    stage.style.transform = `scale(${scale})`;
    viewport.style.height = `${Math.round(STAGE_HEIGHT * scale)}px`;
  }
  new ResizeObserver(fit).observe(aside);

  function renderPreview(): void {
    const id = hovered ?? selected;
    tabs.replaceChildren(
      ...changed.map((tabId) => {
        const tab = h('button', {
          type: 'button',
          class: 'cfg-tab',
          textContent: byId.get(tabId)?.label ?? tabId,
        });
        tab.ariaPressed = String(tabId === selected);
        tab.addEventListener('click', () => {
          selected = tabId;
          hovered = undefined;
          renderPreview();
        });
        return tab;
      }),
    );
    if (!id) {
      viewport.hidden = true;
      caption.textContent = t('settings.previewEmpty');
      return;
    }
    const setting = byId.get(id);
    const { stage, caption: text } = buildPreview(id);
    viewport.hidden = false;
    viewport.replaceChildren(stage);
    const current = setting?.options.find((o) => o.value === setting.get())?.label ?? '';
    caption.replaceChildren(
      h('b', { textContent: `${hovered ? '👆 ' : ''}${setting?.label ?? ''}` }),
      h('br'),
      h('span', {
        textContent: [
          hovered ? t('settings.previewHover') : '',
          t('settings.current', { value: current }),
          text,
        ]
          .filter(Boolean)
          .join(' · '),
      }),
    );
    fit();
  }

  function changedSetting(id: SettingId): void {
    changed = [id, ...changed.filter((c) => c !== id)].slice(0, MAX_TABS);
    selected = id;
    hovered = undefined;
    renderPreview();
  }

  // --- rows -----------------------------------------------------------------
  const rows = h('div', { class: 'cfg-list' });
  let group = '';
  for (const setting of all) {
    if (setting.group !== group) {
      group = setting.group;
      rows.append(h('h2', { class: 'cfg-group', textContent: group }));
    }
    const select = h(
      'select',
      { id: `cfg-${setting.id}` },
      ...setting.options.map((o) => h('option', { value: o.value, textContent: o.label })),
    );
    select.value = setting.get();
    const reset = h('button', {
      type: 'button',
      class: 'cfg-reset',
      textContent: '↺',
      title: t('settings.reset'),
      ariaLabel: t('settings.reset'),
    });
    const syncReset = (): void => {
      reset.style.visibility =
        setting.defaultValue !== undefined && setting.get() !== setting.defaultValue
          ? 'visible'
          : 'hidden';
    };
    syncReset();
    select.addEventListener('change', () => {
      setting.set(select.value);
      syncReset();
      changedSetting(setting.id);
    });
    reset.addEventListener('click', () => {
      if (setting.defaultValue === undefined) return;
      setting.set(setting.defaultValue);
      select.value = setting.get();
      syncReset();
      changedSetting(setting.id);
    });
    const row = h(
      'div',
      { class: 'cfg-row' },
      h(
        'label',
        { class: 'cfg-text', htmlFor: select.id },
        h('span', { class: 'cfg-label', textContent: setting.label }),
        h('span', { class: 'cfg-hint', textContent: setting.hint }),
      ),
      h('div', { class: 'cfg-control' }, select, reset),
    );
    // Hovering or focusing a row previews it until the pointer leaves the list.
    const show = (): void => {
      const next = setting.id === selected ? undefined : setting.id;
      if (hovered === next) return;
      hovered = next;
      renderPreview();
    };
    row.addEventListener('mouseenter', show);
    row.addEventListener('focusin', show);
    rows.append(row);
  }
  rows.addEventListener('mouseleave', () => {
    if (!hovered) return;
    hovered = undefined;
    renderPreview();
  });

  renderPreview();
  return h(
    'section',
    { class: 'page' },
    h(
      'div',
      { class: 'page-nav' },
      h('a', { class: 'back', href: routeHref({ page: 'album' }), textContent: t('page.back') }),
    ),
    h('h1', { textContent: t('settings.title') }),
    h('div', { class: 'cfg-layout' }, rows, aside),
  );
}
