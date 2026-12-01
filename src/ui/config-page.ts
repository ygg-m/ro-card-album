import { DEFAULT_CONFIG, DETAIL_CARD_SIZES, FILTERS_MODES, LAYER_MODES } from '../model/config';
import type { Config } from '../model/config';
import { LOCALES, LOCALE_NAMES } from '../model/i18n';
import type { LocaleId } from '../model/i18n';
import { getConfig, setConfig } from './config';
import { h } from './dom';
import { getLocale, setLocale, t } from './locale';
import { icon } from './icons';
import type { IconName } from './icons';
import { withStepper } from './stepper';
import { THEMES, getTheme, setTheme } from './theme';
import type { Theme } from './theme';

interface Setting {
  id: string;
  group: string;
  label: string;
  hint: string;
  options: { value: string; label: string }[];
  get: () => string;
  set: (value: string) => void;
  /** Absent when there is no single default (the Locale follows the browser). */
  defaultValue?: string;
  /** A caution shown under the control. */
  warning?: string;
  /** Disabled while this returns false. */
  enabled?: () => boolean;
}

type ConfigSettingId =
  | 'filters'
  | 'detailCardSize'
  | 'cardFrame'
  | 'cardSocket'
  | 'cardEffect'
  | 'detailUpscaled'
  | 'albumUpscaled'
  | 'detailTilt'
  | 'detailGlow';

function configSetting(
  id: ConfigSettingId,
  group: string,
  values: readonly string[],
  optionLabel: (value: string) => string,
  extra: Pick<Setting, 'warning' | 'enabled'> = {},
): Setting {
  return {
    ...extra,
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

/** The Album card size is the slider in the sidebar, so it is not listed here. */
function settings(): Setting[] {
  const option = (value: string) => t(`option.${value}`);
  const toggle = (value: string) => t(`option.toggle.${value}`);
  const detail = t('settings.group.detail');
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
      // Changing the Locale reloads the page.
      set: (value) => setLocale(value as LocaleId),
    },
    configSetting('filters', t('settings.group.album'), FILTERS_MODES, option),
    configSetting('albumUpscaled', t('settings.group.album'), LAYER_MODES, toggle, {
      warning: t('setting.albumUpscaled.warning'),
    }),
    configSetting('detailCardSize', detail, DETAIL_CARD_SIZES, option),
    configSetting('detailUpscaled', detail, LAYER_MODES, toggle),
    configSetting('detailTilt', detail, LAYER_MODES, toggle),
    configSetting('detailGlow', detail, LAYER_MODES, toggle, {
      enabled: () => getConfig().detailTilt === 'off',
    }),
    configSetting('cardFrame', t('settings.group.card'), LAYER_MODES, option),
    configSetting('cardSocket', t('settings.group.card'), LAYER_MODES, option),
    configSetting('cardEffect', t('settings.group.card'), LAYER_MODES, option),
  ];
}

const groupIcons = new Map<string, IconName>([
  [t('settings.group.appearance'), 'palette'],
  [t('settings.group.album'), 'album'],
  [t('settings.group.detail'), 'card'],
  [t('settings.group.card'), 'layers'],
]);

/** The settings, as a collapsible panel for the sidebar. */
export function renderSettingsPanel(): HTMLElement {
  const panel = h(
    'details',
    { class: 'settings-panel side-section' },
    h('summary', {}, icon('settings'), t('settings.title')),
  );
  let group = '';
  const syncs: (() => void)[] = [];
  for (const setting of settings()) {
    if (setting.group !== group) {
      group = setting.group;
      panel.append(
        h('h2', { class: 'cfg-group' }, icon(groupIcons.get(group) ?? 'settings'), group),
      );
    }
    // On/off is a switch; any other set of choices is a dropdown with previous/next buttons.
    const [first, second] = setting.options;
    const isToggle =
      setting.options.length === 2 && first?.value === 'on' && second?.value === 'off';
    const select = h(
      'select',
      { id: `cfg-${setting.id}`, title: setting.hint },
      ...setting.options.map((o) => h('option', { value: o.value, textContent: o.label })),
    );
    const switchInput = h('input', {
      type: 'checkbox',
      id: `cfg-${setting.id}`,
      class: 'cfg-switch',
      title: setting.hint,
    });
    switchInput.setAttribute('role', 'switch');
    const stepper = withStepper(select);
    select.value = setting.get();
    const reset = h('button', {
      type: 'button',
      class: 'cfg-reset',
      title: t('settings.reset'),
      ariaLabel: t('settings.reset'),
    });
    reset.append(icon('reset'));
    const syncReset = (): void => {
      reset.style.visibility =
        setting.defaultValue !== undefined && setting.get() !== setting.defaultValue
          ? 'visible'
          : 'hidden';
    };
    const sync = (): void => {
      syncReset();
      const disabled = setting.enabled ? !setting.enabled() : false;
      select.value = setting.get();
      select.disabled = disabled;
      stepper.refresh();
      switchInput.checked = setting.get() === first?.value;
      switchInput.disabled = disabled;
    };
    syncs.push(sync);
    sync();
    // One setting can enable another (tilt and glow), so every control re-reads its state.
    select.addEventListener('change', () => {
      setting.set(select.value);
      for (const s of syncs) s();
    });
    switchInput.addEventListener('change', () => {
      if (!first || !second) return;
      setting.set(switchInput.checked ? first.value : second.value);
      for (const s of syncs) s();
    });
    reset.addEventListener('click', () => {
      if (setting.defaultValue === undefined) return;
      setting.set(setting.defaultValue);
      for (const s of syncs) s();
    });
    const row = h(
      'div',
      { class: 'cfg-row', title: setting.hint },
      h('label', {
        class: 'cfg-label',
        htmlFor: `cfg-${setting.id}`,
        textContent: setting.label,
      }),
      h('div', { class: 'cfg-control' }, isToggle ? switchInput : stepper.element, reset),
    );
    if (isToggle) row.classList.add('cfg-toggle');
    if (setting.warning)
      row.append(
        h('p', { class: 'cfg-warning', role: 'note', textContent: `⚠ ${setting.warning}` }),
      );
    panel.append(row);
  }
  return panel;
}
