import { EMPTY_QUERY, KEYWORDS, SORT_KEYS } from './album';
import type { AlbumQuery, KeywordId, SortKey, SourceKind } from './album';
import { CARD_CLASSES, SOCKET_POSITIONS } from './schema';
import type { CardClass, SocketPosition } from './schema';

const SOURCE_KINDS: readonly SourceKind[] = ['monster', 'item'];
const KEYWORD_IDS: readonly string[] = KEYWORDS.map((k) => k.id);

function list<T extends string>(raw: string | null, allowed: readonly T[]): T[] {
  if (!raw) return [];
  const seen = new Set<string>();
  for (const part of raw.split(',')) seen.add(part);
  return allowed.filter((a) => seen.has(a));
}

/** Parse the URL query string into a query. Unknown or invalid values are dropped. */
export function parseQuery(params: URLSearchParams): AlbumQuery {
  const monsterId = Number(params.get('monster'));
  const sort = params.get('sort');
  return {
    text: params.get('q') ?? '',
    classes: list<CardClass>(params.get('class'), CARD_CLASSES),
    positions: list<SocketPosition>(params.get('socket'), SOCKET_POSITIONS),
    // Element names are free-form (they come from the data), so keep them as given.
    elements: (params.get('element') ?? '').split(',').filter(Boolean),
    ...(Number.isInteger(monsterId) && monsterId > 0 ? { monsterId } : {}),
    sourceKinds: list<SourceKind>(params.get('source'), SOURCE_KINDS),
    suffix: params.get('suffix') ?? '',
    keywords: list<string>(params.get('has'), KEYWORD_IDS) as KeywordId[],
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : EMPTY_QUERY.sort,
  };
}

/** Serialize a query; defaults are omitted so the default view has a clean URL. */
export function serializeQuery(query: AlbumQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.text) params.set('q', query.text);
  if (query.classes.length) params.set('class', query.classes.join(','));
  if (query.positions.length) params.set('socket', query.positions.join(','));
  if (query.elements.length) params.set('element', query.elements.join(','));
  if (query.monsterId !== undefined) params.set('monster', String(query.monsterId));
  if (query.sourceKinds.length) params.set('source', query.sourceKinds.join(','));
  if (query.suffix) params.set('suffix', query.suffix);
  if (query.keywords.length) params.set('has', query.keywords.join(','));
  if (query.sort !== EMPTY_QUERY.sort) params.set('sort', query.sort);
  return params;
}
