import { resolveAlbumCardSize, resolveDetailCardSize, resolveFiltersOpen } from '../model/config';
import type { AlbumCardSize, DetailCardSize, FiltersMode } from '../model/config';
import { LOCALE_NAMES, translate } from '../model/i18n';
import type { LocaleId } from '../model/i18n';
import type { Card } from '../model/schema';
import { getAllCards, getCardText } from './card-store';
import { getConfig } from './config';
import { effectNodes, h } from './dom';
import { getLocale, t } from './locale';
import { getTheme } from './theme';
import type { Theme } from './theme';
import { isNarrow } from './viewport';
import './ro-card';

export const SETTING_IDS = [
  'theme',
  'language',
  'albumCardSize',
  'filters',
  'detailCardSize',
] as const;
export type SettingId = (typeof SETTING_IDS)[number];

/** The miniature app is laid out at this size and scaled down to fit the panel. */
export const STAGE_WIDTH = 840;
export const STAGE_HEIGHT = 640;

export interface Preview {
  stage: HTMLElement;
  caption: string;
}

/** One Card per Card Class, so the preview shows the frames and not just ten look-alikes. */
function sampleCards(count: number): Card[] {
  const byClass = new Map<string, Card>();
  for (const card of getAllCards()) if (!byClass.has(card.class)) byClass.set(card.class, card);
  return [...byClass.values()].slice(0, count);
}

function roCard(id: number, size: string): HTMLElement {
  const card = document.createElement('ro-card');
  card.setAttribute('card-id', String(id));
  card.setAttribute('size', size);
  return card;
}

function stage(theme?: 'light' | 'dark'): HTMLElement {
  const node = h('div', { class: 'cfg-stage' });
  if (theme) node.dataset.theme = theme;
  node.inert = true;
  node.setAttribute('aria-hidden', 'true');
  return node;
}

/** The Album's header and toolbar, with the interface text in `locale`. */
function miniToolbar(locale: LocaleId, { filtersOpen }: { filtersOpen: boolean }): HTMLElement[] {
  const tr = (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars);
  const chips = ['normal', 'mvp', 'boss', 'sealed'].map((c, i) => {
    const chip = h('button', { type: 'button', class: 'chip', textContent: tr(`class.${c}`) });
    chip.ariaPressed = String(i === 0);
    return chip;
  });
  const filters = h(
    'details',
    { class: 'filters' },
    h('summary', { textContent: tr('filters.toggle') }),
    h(
      'div',
      { class: 'chips' },
      h('span', { class: 'chips-title', textContent: tr('group.class') }),
      ...chips,
    ),
  );
  filters.open = filtersOpen;
  return [
    h(
      'header',
      { class: 'app-header' },
      h('span', { class: 'brand', textContent: tr('app.title') }),
    ),
    h(
      'div',
      { class: 'toolbar cfg-toolbar' },
      h(
        'div',
        { class: 'row' },
        h('input', { type: 'search', placeholder: tr('search.placeholder') }),
        h('select', {}, h('option', { textContent: `${tr('sort.label')}: ${tr('sort.id')}` })),
      ),
      filters,
      h('p', {
        class: 'count',
        textContent: tr('album.count', { shown: 8, total: getAllCards().length }),
      }),
    ),
  ];
}

function miniGrid(size: string, count: number): HTMLElement {
  const cards = sampleCards(count).map((card) => roCard(card.id, size));
  return h('div', { class: 'cfg-grid' }, ...cards);
}

const themeName = (theme: Theme): string => t(`theme.${theme}`);

/** What `auto` resolves to right now, so the preview can force it onto the stage. */
const resolvedTheme = (theme: Theme): 'light' | 'dark' =>
  theme === 'auto'
    ? matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark'
    : theme;

export function buildPreview(id: SettingId): Preview {
  const config = getConfig();
  const narrow = isNarrow();
  switch (id) {
    case 'theme': {
      const theme = getTheme();
      const root = stage(resolvedTheme(theme));
      root.append(...miniToolbar(getLocale(), { filtersOpen: false }), miniGrid('sm', 4));
      return { stage: root, caption: t('preview.theme', { theme: themeName(theme) }) };
    }
    case 'language': {
      const locale = getLocale();
      const root = stage();
      root.append(...miniToolbar(locale, { filtersOpen: true }), miniGrid('sm', 4));
      return {
        stage: root,
        caption: t('preview.language', { language: LOCALE_NAMES[locale] }),
      };
    }
    case 'albumCardSize': {
      const choice: AlbumCardSize = config.albumCardSize;
      const root = stage();
      root.append(miniGrid(resolveAlbumCardSize(choice, narrow), 8));
      return { stage: root, caption: t('preview.albumCardSize') };
    }
    case 'filters': {
      const choice: FiltersMode = config.filters;
      const root = stage();
      root.append(
        ...miniToolbar(getLocale(), { filtersOpen: resolveFiltersOpen(choice, narrow) }),
        miniGrid('sm', 4),
      );
      return { stage: root, caption: t('preview.filters') };
    }
    case 'detailCardSize': {
      const choice: DetailCardSize = config.detailCardSize;
      const [card] = sampleCards(1);
      const root = stage();
      const text = card && getCardText(card.id);
      if (card && text) {
        root.append(
          h(
            'div',
            { class: 'detail' },
            roCard(card.id, resolveDetailCardSize(choice, narrow)),
            h(
              'div',
              { class: 'info' },
              h('h1', { textContent: text.name }),
              h('p', { class: 'effect-text' }, ...effectNodes(text.description)),
            ),
          ),
        );
      }
      return { stage: root, caption: t('preview.detailCardSize') };
    }
  }
}
