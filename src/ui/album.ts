import { EMPTY_QUERY, KEYWORDS, SORT_KEYS, buildIndex, queryAlbum } from '../model/album';
import type { AlbumQuery, SortKey } from '../model/album';
import { parseQuery, serializeQuery } from '../model/album-url';
import { CARD_HEIGHT, CARD_SIZES, CARD_SIZE_SCALE, CARD_WIDTH } from '../model/card-view';
import { resolveAlbumCardSize, resolveFiltersOpen } from '../model/config';
import { CARD_CLASSES, SOCKET_POSITIONS } from '../model/schema';
import type { Card } from '../model/schema';
import {
  getAllCards,
  getBaseCardTexts,
  getCardTexts,
  getMonsterName,
  getMonsters,
} from './card-store';
import { setActiveCardList } from './card-list';
import { getConfig, onConfigChange, setConfig } from './config';
import { h } from './dom';
import { t } from './locale';
import { isNarrow, onNarrowChange } from './viewport';
import { createCellLoader } from './cell-loader';
import { icon } from './icons';
import type { IconName } from './icons';
import { withStepper } from './stepper';

const SOURCE_KINDS = ['monster', 'item'] as const;

type ChipKey = 'classes' | 'positions' | 'elements' | 'sourceKinds' | 'keywords';

/**
 * Mount the Album grid into `root`. The controls (search, filters, card size) come back as
 * `toolbar` for the sidebar. `refresh` re-checks which cards to load after the Album is un-hidden.
 */
export function mountAlbum(root: HTMLElement): { refresh: () => void; toolbar: HTMLElement } {
  const index = buildIndex(getAllCards(), getCardTexts(), getMonsters(), getBaseCardTexts());
  let query = parseQuery(new URLSearchParams(location.search));
  let results: Card[] = [];

  // --- controls -------------------------------------------------------------
  const search = h('input', {
    type: 'search',
    placeholder: t('search.placeholder'),
    ariaLabel: t('search.label'),
  });
  const sort = h(
    'select',
    { ariaLabel: t('sort.label') },
    ...SORT_KEYS.map((k) => h('option', { value: k, textContent: t(`sort.${k}`) })),
  );
  const suffix = h('input', {
    type: 'search',
    placeholder: t('suffix.label'),
    ariaLabel: t('suffix.label'),
  });

  // Monster picker: datalist values are "Name (#id)" so duplicate names stay distinct.
  const monsterList = h('datalist', { id: 'monster-list' });
  const monsterLabel = (id: number) => `${getMonsterName(id) ?? t('monster.fallback')} (#${id})`;
  const sourceMonsterIds = new Set(index.entries.flatMap((e) => [...e.monsterIds]));
  const monsterByLabel = new Map<string, number>();
  for (const id of sourceMonsterIds) {
    const label = monsterLabel(id);
    monsterByLabel.set(label, id);
    monsterList.append(h('option', { value: label }));
  }
  const monster = h('input', {
    type: 'search',
    placeholder: t('monster.picker'),
    ariaLabel: t('monster.picker'),
  });
  monster.setAttribute('list', 'monster-list');

  const chipButtons = new Map<string, HTMLButtonElement>();
  function chipGroup(
    title: string,
    iconName: IconName,
    key: ChipKey,
    options: readonly { value: string; label: string }[],
  ): HTMLElement {
    const group = h('div', { class: 'chips', role: 'group', ariaLabel: title });
    group.append(h('span', { class: 'chips-title' }, icon(iconName), title));
    for (const { value, label } of options) {
      const button = h('button', { type: 'button', class: 'chip', textContent: label });
      button.addEventListener('click', () => {
        const current = query[key] as string[];
        const next = current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value];
        update({ ...query, [key]: next } as AlbumQuery);
      });
      chipButtons.set(`${key}:${value}`, button);
      group.append(button);
    }
    return group;
  }

  const elements = [
    ...new Set(getMonsters().flatMap((m) => (m.element ? [m.element.name] : []))),
  ].sort();
  const count = h('p', { class: 'count', ariaLive: 'polite' });
  const clear = h('button', { type: 'button', class: 'clear' }, icon('clear'), t('album.clear'));
  const filters = h('details', { class: 'filters side-section' });
  const sizeSlider = h('input', {
    type: 'range',
    min: '0',
    max: String(CARD_SIZES.length - 1),
    step: '1',
    ariaLabel: t('slider.cardSize'),
  });
  const sizeName = h('span', { class: 'size-name' });
  const sizeReset = h('button', {
    type: 'button',
    class: 'cfg-reset',
    title: t('settings.reset'),
    ariaLabel: t('settings.reset'),
  });
  sizeReset.append(icon('reset'));
  const sizeStepper = withStepper(sizeSlider);
  const sortStepper = withStepper(sort);
  const sizeControl = h(
    'div',
    { class: 'size-control' },
    h('span', { class: 'size-title' }, t('slider.cardSize'), ': ', sizeName),
    h('span', { class: 'size-row' }, sizeStepper.element, sizeReset),
  );
  // A text input with a small icon inside its left edge.
  const field = (iconName: IconName, input: HTMLInputElement): HTMLElement =>
    h('div', { class: 'field' }, icon(iconName), input);
  const section = (
    iconName: IconName,
    title: string,
    ...children: HTMLElement[]
  ): HTMLDetailsElement => {
    const details = h(
      'details',
      { class: 'side-section' },
      h('summary', {}, icon(iconName), title),
    );
    details.open = true;
    details.append(...children);
    return details;
  };
  const toolbar = h(
    'div',
    { class: 'toolbar' },
    h('div', { class: 'row result-row' }, count, clear),
    section('view', t('section.view'), sizeControl),
    section(
      'search',
      t('section.search'),
      h(
        'div',
        { class: 'row' },
        field('search', search),
        sortStepper.element,
        field('tag', suffix),
        field('source', monster),
        monsterList,
      ),
    ),
    filters,
  );
  filters.open = resolveFiltersOpen(getConfig().filters, isNarrow());
  const filterBadge = h('span', { class: 'filter-badge', hidden: true });
  filters.append(
    h('summary', {}, icon('filter'), t('filters.toggle'), filterBadge),
    chipGroup(
      t('group.class'),
      'card',
      'classes',
      CARD_CLASSES.map((c) => ({ value: c, label: t(`class.${c}`) })),
    ),
    chipGroup(
      t('group.socket'),
      'socket',
      'positions',
      SOCKET_POSITIONS.map((p) => ({ value: p, label: t(`socket.${p}`) })),
    ),
    chipGroup(
      t('group.element'),
      'element',
      'elements',
      elements.map((e) => ({ value: e, label: t(`element.${e}`) })),
    ),
    chipGroup(
      t('group.source'),
      'source',
      'sourceKinds',
      SOURCE_KINDS.map((k) => ({ value: k, label: t(`source.${k}`) })),
    ),
    chipGroup(
      t('group.effect'),
      'effect',
      'keywords',
      KEYWORDS.map((k) => ({ value: k.id, label: t(`keyword.${k.id}`) })),
    ),
  );

  // --- grid -----------------------------------------------------------------
  const grid = h('div', { class: 'grid', role: 'list' });
  const empty = h('p', { class: 'empty', textContent: t('album.empty') });

  // Cells are placeholders until they are near the viewport and the page is not being flung.
  const cardSize = () => resolveAlbumCardSize(getConfig().albumCardSize, isNarrow());
  const upscaled = () => getConfig().albumUpscaled === 'on';
  const loader = createCellLoader({ cardSize, upscaled });

  // Phones get smaller cards, and the Config can pick a size; resize the ones already mounted.
  const resizeCards = (): void => {
    // Cells are the card's size, so a bigger card is not cropped.
    const scale = CARD_SIZE_SCALE[cardSize()];
    grid.style.setProperty('--cell-w', `${CARD_WIDTH * scale}px`);
    grid.style.setProperty('--cell-h', `${CARD_HEIGHT * scale}px`);
    grid.style.setProperty('--cell-gap', scale < 0.55 ? '8px' : '12px');
    for (const card of grid.querySelectorAll('ro-card')) {
      card.setAttribute('size', cardSize());
      card.toggleAttribute('upscaled', upscaled());
      card.refresh();
    }
    sizeSlider.value = String(CARD_SIZES.indexOf(cardSize()));
    sizeStepper.refresh();
    sizeName.textContent = t(`option.${cardSize()}`);
    sizeReset.style.visibility = getConfig().albumCardSize === 'auto' ? 'hidden' : 'visible';
  };
  sizeSlider.addEventListener('input', () => {
    const size = CARD_SIZES[Number(sizeSlider.value)];
    if (size) setConfig({ albumCardSize: size });
  });
  sizeReset.addEventListener('click', () => setConfig({ albumCardSize: 'auto' }));
  onNarrowChange(resizeCards);
  onConfigChange((config) => {
    resizeCards();
    filters.open = resolveFiltersOpen(config.filters, isNarrow());
  });

  resizeCards();

  function renderGrid(): void {
    loader.reset();
    const cells = results.map((card, i) => {
      const cell = h('a', { class: 'cell', href: `#/card/${card.id}`, tabIndex: i === 0 ? 0 : -1 });
      cell.dataset.id = String(card.id);
      cell.setAttribute('role', 'listitem');
      const name = getCardTexts()[String(card.id)]?.name;
      cell.ariaLabel = name ? `${name} (#${card.id})` : t('album.cellLabel', { id: card.id });
      loader.observe(cell);
      return cell;
    });
    grid.replaceChildren(...cells);
    empty.hidden = results.length > 0;
  }

  // Arrow keys move between cells; the row length is measured from the layout.
  grid.addEventListener('keydown', (event) => {
    const cells = [...grid.children] as HTMLElement[];
    const current = cells.indexOf(document.activeElement as HTMLElement);
    if (current < 0 || !cells[0]) return;
    const columns = cells.filter((c) => c.offsetTop === cells[0]?.offsetTop).length || 1;
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
      PageDown: columns * 3,
      PageUp: -columns * 3,
      Home: -current,
      End: cells.length - 1 - current,
    };
    const step = moves[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const target = cells[Math.min(cells.length - 1, Math.max(0, current + step))];
    if (!target) return;
    cells[current]?.setAttribute('tabindex', '-1');
    target.setAttribute('tabindex', '0');
    target.focus();
  });

  document.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement;
    if (event.key === '/' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) {
      event.preventDefault();
      search.focus();
    }
  });

  // --- state ----------------------------------------------------------------
  function sync(): void {
    search.value = query.text;
    sort.value = query.sort;
    sortStepper.refresh();
    suffix.value = query.suffix;
    monster.value = query.monsterId === undefined ? '' : monsterLabel(query.monsterId);
    for (const [key, button] of chipButtons) {
      const [group, value = ''] = key.split(':') as [ChipKey, string];
      button.ariaPressed = String((query[group] as string[]).includes(value));
    }
    clear.hidden = serializeQuery(query).size === 0;
    const active = [...chipButtons.values()].filter((b) => b.ariaPressed === 'true').length;
    filterBadge.textContent = String(active);
    filterBadge.hidden = active === 0;
  }

  function apply(): void {
    results = queryAlbum(index, query);
    setActiveCardList(results.map((card) => card.id));
    count.textContent = t('album.count', {
      shown: results.length,
      total: index.entries.length,
    });
    renderGrid();
  }

  function update(next: AlbumQuery, { syncInputs = true } = {}): void {
    query = next;
    const urlParams = serializeQuery(query);
    const lang = new URLSearchParams(location.search).get('lang');
    if (lang) urlParams.set('lang', lang);
    const params = urlParams.toString();
    // Keep the hash (a card route) when only the query string changes.
    history.replaceState(
      null,
      '',
      `${location.pathname}${params ? `?${params}` : ''}${location.hash}`,
    );
    appliedSearch = location.search;
    if (syncInputs) sync();
    else clear.hidden = serializeQuery(query).size === 0;
    apply();
  }

  let appliedSearch = location.search;
  let timer: number | undefined;
  search.addEventListener('input', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(
      () => update({ ...query, text: search.value }, { syncInputs: false }),
      120,
    );
  });
  suffix.addEventListener('input', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(
      () => update({ ...query, suffix: suffix.value }, { syncInputs: false }),
      120,
    );
  });
  sort.addEventListener('change', () => update({ ...query, sort: sort.value as SortKey }));
  monster.addEventListener('change', () => {
    const id = monsterByLabel.get(monster.value);
    if (id !== undefined) update({ ...query, monsterId: id });
    else if (monster.value === '') {
      const next = { ...query };
      delete next.monsterId;
      update(next);
    }
  });
  clear.addEventListener('click', () => update({ ...EMPTY_QUERY }));
  window.addEventListener('popstate', () => {
    // Opening a card or going back also fires popstate; only rebuild when the query changed.
    if (location.search === appliedSearch) return;
    appliedSearch = location.search;
    query = parseQuery(new URLSearchParams(location.search));
    sync();
    apply();
  });

  root.replaceChildren(h('h1', { class: 'sr-only', textContent: t('app.title') }), grid, empty);
  sync();
  apply();
  return { refresh: () => loader.refresh(), toolbar };
}
