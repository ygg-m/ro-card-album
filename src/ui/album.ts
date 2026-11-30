import { EMPTY_QUERY, KEYWORDS, SORT_KEYS, buildIndex, queryAlbum } from '../model/album';
import type { AlbumQuery, SortKey } from '../model/album';
import { parseQuery, serializeQuery } from '../model/album-url';
import { socketLabel } from '../model/card-view';
import { CARD_CLASSES, SOCKET_POSITIONS } from '../model/schema';
import type { Card } from '../model/schema';
import { getAllCards, getCardTexts, getMonsterName, getMonsters } from './card-store';
import './ro-card';

const SORT_LABELS: Record<SortKey, string> = {
  id: 'Id',
  name: 'Name',
  date: 'Newest first',
  class: 'Card Class',
};
const SOURCE_OPTIONS = [
  { value: 'monster', label: 'Dropped by a monster' },
  { value: 'item', label: 'Found in a Card Album' },
] as const;

const capitalize = (s: string) => (s === 'mvp' ? 'MVP' : s.charAt(0).toUpperCase() + s.slice(1));

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const { class: className, ...rest } = props;
  const node = Object.assign(document.createElement(tag), rest);
  if (className) node.className = className;
  node.append(...children);
  return node;
}

type ChipKey = 'classes' | 'positions' | 'elements' | 'sourceKinds' | 'keywords';

export function mountAlbum(root: HTMLElement): void {
  const index = buildIndex(getAllCards(), getCardTexts(), getMonsters());
  let query = parseQuery(new URLSearchParams(location.search));
  let results: Card[] = [];

  // --- controls -------------------------------------------------------------
  const search = h('input', {
    type: 'search',
    placeholder: 'Search name or effect  (press / to focus)',
    ariaLabel: 'Search cards',
  });
  const sort = h(
    'select',
    { ariaLabel: 'Sort by' },
    ...SORT_KEYS.map((k) => h('option', { value: k, textContent: SORT_LABELS[k] })),
  );
  const suffix = h('input', { type: 'search', placeholder: 'Suffix', ariaLabel: 'Suffix' });

  // Monster picker: datalist values are "Name (#id)" so duplicate names stay distinct.
  const monsterList = h('datalist', { id: 'monster-list' });
  const monsterLabel = (id: number) => `${getMonsterName(id) ?? 'Monster'} (#${id})`;
  const sourceMonsterIds = new Set(index.entries.flatMap((e) => [...e.monsterIds]));
  const monsterByLabel = new Map<string, number>();
  for (const id of sourceMonsterIds) {
    const label = monsterLabel(id);
    monsterByLabel.set(label, id);
    monsterList.append(h('option', { value: label }));
  }
  const monster = h('input', {
    type: 'search',
    placeholder: 'Source Monster',
    ariaLabel: 'Source Monster',
  });
  monster.setAttribute('list', 'monster-list');

  const chipButtons = new Map<string, HTMLButtonElement>();
  function chipGroup(
    title: string,
    key: ChipKey,
    options: readonly { value: string; label: string }[],
  ): HTMLElement {
    const group = h('div', { class: 'chips', role: 'group', ariaLabel: title });
    group.append(h('span', { class: 'chips-title', textContent: title }));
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
  const clear = h('button', { type: 'button', class: 'clear', textContent: 'Clear filters' });
  const toolbar = h(
    'div',
    { class: 'toolbar' },
    h('div', { class: 'row' }, search, sort, suffix, monster, monsterList),
    chipGroup(
      'Card Class',
      'classes',
      CARD_CLASSES.map((c) => ({ value: c, label: capitalize(c) })),
    ),
    chipGroup(
      'Socket Position',
      'positions',
      SOCKET_POSITIONS.map((p) => ({ value: p, label: socketLabel(p) })),
    ),
    chipGroup(
      'Monster element',
      'elements',
      elements.map((e) => ({ value: e, label: e })),
    ),
    chipGroup('Source', 'sourceKinds', SOURCE_OPTIONS),
    chipGroup(
      'Effect',
      'keywords',
      KEYWORDS.map((k) => ({ value: k.id, label: k.label })),
    ),
    h('div', { class: 'row' }, count, clear),
  );

  // --- grid -----------------------------------------------------------------
  const grid = h('div', { class: 'grid', role: 'list' });
  const empty = h('p', { class: 'empty', textContent: 'No cards match these filters.' });

  // Cards are mounted when their cell nears the viewport, so 1,200+ cells stay cheap.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const cell = entry.target as HTMLElement;
        observer.unobserve(cell);
        const card = document.createElement('ro-card');
        card.setAttribute('card-id', cell.dataset.id ?? '');
        card.setAttribute('size', 'sm');
        cell.append(card);
      }
    },
    { rootMargin: '600px 0px' },
  );

  function renderGrid(): void {
    observer.disconnect();
    const cells = results.map((card, i) => {
      const cell = h('a', { class: 'cell', href: `#/card/${card.id}`, tabIndex: i === 0 ? 0 : -1 });
      cell.dataset.id = String(card.id);
      cell.setAttribute('role', 'listitem');
      cell.ariaLabel = `Card ${card.id}`;
      observer.observe(cell);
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
    suffix.value = query.suffix;
    monster.value = query.monsterId === undefined ? '' : monsterLabel(query.monsterId);
    for (const [key, button] of chipButtons) {
      const [group, value = ''] = key.split(':') as [ChipKey, string];
      button.ariaPressed = String((query[group] as string[]).includes(value));
    }
    clear.hidden = serializeQuery(query).size === 0;
  }

  function apply(): void {
    results = queryAlbum(index, query);
    count.textContent = `${results.length} of ${index.entries.length} cards`;
    renderGrid();
  }

  function update(next: AlbumQuery, { syncInputs = true } = {}): void {
    query = next;
    const params = serializeQuery(query).toString();
    // Keep the hash (a card route) when only the query string changes.
    history.replaceState(
      null,
      '',
      `${location.pathname}${params ? `?${params}` : ''}${location.hash}`,
    );
    if (syncInputs) sync();
    else {
      clear.hidden = params === '';
    }
    apply();
  }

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
    query = parseQuery(new URLSearchParams(location.search));
    sync();
    apply();
  });

  root.replaceChildren(
    h('header', {}, h('h1', { textContent: 'RO Card Album' })),
    toolbar,
    grid,
    empty,
  );
  sync();
  apply();
}
