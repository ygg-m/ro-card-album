import { CARD_CLASSES } from './schema';
import type { Card, CardClass, Monster, SocketPosition } from './schema';

/** Sort keys from PLAN.md section 9. `date` is newest first. */
export const SORT_KEYS = ['id', 'name', 'date', 'class'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export type SourceKind = 'monster' | 'item';

/** "Has effect keyword" chips, derived from English effect text. Only unambiguous stats. */
export const KEYWORDS = [
  { id: 'atk', label: 'ATK', pattern: /\bATK\b/ },
  { id: 'matk', label: 'MATK', pattern: /\bMATK\b/ },
  { id: 'crit', label: 'Crit', pattern: /\bCrit/i },
  { id: 'hit', label: 'Hit', pattern: /\bHit\b/ },
  { id: 'flee', label: 'Flee', pattern: /\bFlee\b/ },
  { id: 'maxhp', label: 'MaxHP', pattern: /\bMax HP\b/i },
  { id: 'maxsp', label: 'MaxSP', pattern: /\bMax SP\b/i },
  { id: 'aspd', label: 'ASPD', pattern: /\bASPD\b/i },
  { id: 'def', label: 'DEF', pattern: /\bDEF\b/ },
  { id: 'mdef', label: 'MDEF', pattern: /\bMDEF\b/ },
  { id: 'cast', label: 'Cast time', pattern: /\bcast(ing)? (time|delay)\b/i },
  { id: 'heal', label: 'Heal', pattern: /\bheal/i },
] as const;
export type KeywordId = (typeof KEYWORDS)[number]['id'];

/** Every filter is optional; an empty list or undefined means "no constraint". */
export interface AlbumQuery {
  text: string;
  classes: CardClass[];
  positions: SocketPosition[];
  /** Matches Cards with a Source Monster of one of these elements. */
  elements: string[];
  /** Matches Cards dropped by this monster. */
  monsterId?: number;
  /** Matches Cards that have a Source of one of these kinds. */
  sourceKinds: SourceKind[];
  /** Case-insensitive substring of the Suffix. */
  suffix: string;
  /** A Card must have all the chosen keywords. */
  keywords: KeywordId[];
  sort: SortKey;
}

export const EMPTY_QUERY: AlbumQuery = {
  text: '',
  classes: [],
  positions: [],
  elements: [],
  sourceKinds: [],
  suffix: '',
  keywords: [],
  sort: 'id',
};

export interface CardText {
  name: string;
  description: string;
}

interface Entry {
  card: Card;
  name: string;
  /** Normalized name and effect text, for the text filter. */
  haystack: string;
  suffix: string;
  elements: Set<string>;
  monsterIds: Set<number>;
  sourceKinds: Set<SourceKind>;
  keywords: Set<KeywordId>;
}

export interface AlbumIndex {
  entries: Entry[];
}

const COLOR_CODE = /\^[0-9a-f]{6}/gi;

/** Lowercase, strip accents, so "pupa" finds "Púpa". */
export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * Precompute everything the filters need. `text` is the active Locale (falls back to
 * `baseText` per Card); keywords always come from `baseText` (English) so chips work in
 * every Locale.
 */
export function buildIndex(
  cards: readonly Card[],
  text: Readonly<Record<string, CardText>>,
  monsters: readonly Monster[],
  baseText: Readonly<Record<string, CardText>> = text,
): AlbumIndex {
  const monsterById = new Map(monsters.map((m) => [m.id, m]));
  const entries = cards.map((card): Entry => {
    const own = text[String(card.id)] ?? baseText[String(card.id)];
    const base = baseText[String(card.id)] ?? own;
    const elements = new Set<string>();
    const monsterIds = new Set<number>();
    const sourceKinds = new Set<SourceKind>();
    for (const source of card.sources) {
      sourceKinds.add(source.kind);
      if (source.kind !== 'monster') continue;
      monsterIds.add(source.monsterId);
      const element = monsterById.get(source.monsterId)?.element?.name;
      if (element) elements.add(element);
    }
    const effect = (base?.description ?? '').replace(COLOR_CODE, '');
    const keywords = new Set(KEYWORDS.filter((k) => k.pattern.test(effect)).map((k) => k.id));
    const name = own?.name ?? '';
    return {
      card,
      name,
      haystack: normalizeText(`${name}\n${(own?.description ?? '').replace(COLOR_CODE, '')}`),
      suffix: normalizeText(card.suffix ?? ''),
      elements,
      monsterIds,
      sourceKinds,
      keywords,
    };
  });
  return { entries };
}

function matches(entry: Entry, query: AlbumQuery, text: string, suffix: string): boolean {
  const { card } = entry;
  if (query.classes.length && !query.classes.includes(card.class)) return false;
  if (query.positions.length && !query.positions.includes(card.socketPosition)) return false;
  if (query.elements.length && !query.elements.some((e) => entry.elements.has(e))) return false;
  if (query.monsterId !== undefined && !entry.monsterIds.has(query.monsterId)) return false;
  if (query.sourceKinds.length && !query.sourceKinds.some((k) => entry.sourceKinds.has(k))) {
    return false;
  }
  if (suffix && !entry.suffix.includes(suffix)) return false;
  if (query.keywords.some((k) => !entry.keywords.has(k))) return false;
  return !text || entry.haystack.includes(text);
}

const CLASS_ORDER = new Map<CardClass, number>(CARD_CLASSES.map((c, i) => [c, i]));

function compare(sort: SortKey): (a: Entry, b: Entry) => number {
  const byId = (a: Entry, b: Entry) => a.card.id - b.card.id;
  switch (sort) {
    case 'id':
      return byId;
    case 'name':
      return (a, b) => a.name.localeCompare(b.name) || byId(a, b);
    case 'date':
      // ISO dates sort as strings; Cards without a date go last.
      return (a, b) => {
        const x = a.card.dateAdded;
        const y = b.card.dateAdded;
        if (x === y) return byId(a, b);
        if (!x) return 1;
        if (!y) return -1;
        return y < x ? -1 : 1;
      };
    case 'class':
      return (a, b) =>
        (CLASS_ORDER.get(a.card.class) ?? 0) - (CLASS_ORDER.get(b.card.class) ?? 0) || byId(a, b);
  }
}

/** Filtered and sorted Cards. Does not mutate the index. */
export function queryAlbum(index: AlbumIndex, query: AlbumQuery): Card[] {
  const text = normalizeText(query.text.trim());
  const suffix = normalizeText(query.suffix.trim());
  return index.entries
    .filter((entry) => matches(entry, query, text, suffix))
    .sort(compare(query.sort))
    .map((entry) => entry.card);
}
