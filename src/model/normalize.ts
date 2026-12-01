import type { Album, Card, DataReport, GameMap, Locale, Monster, SocketPosition } from './schema';
import { CardClassSchema } from './schema';

/**
 * Pure normalizers: raw Divine Pride JSON (as kept in "Python Scripts/") -> app data.
 * No file access here; scripts/build-data.ts does the IO. Raw shapes are loose on
 * purpose (the source has nulls and mixed languages), so everything is validated
 * by the zod schemas afterwards.
 */

// ---- raw shapes ---------------------------------------------------------

export interface RawCard {
  id: string;
  aegisName?: string | null;
  name?: string | null;
  description?: string | null;
  type?: string;
  compositionPos?: string | null;
  originalDescription?: string | null;
  cardSuffix?: string | null;
  cardPrefix?: string | null;
  dateAdded?: string | null;
  dropFrom?: string[];
  dropsFromItem?: { sourceId: number; sourceName?: string | null; chance: number }[];
}

export interface RawMonster {
  id: number;
  dbname?: string | null;
  name?: string | null;
  level?: number | null;
  mvp?: boolean | number | null;
  element?: unknown;
  elementLevel?: string | number | null;
  spawn?: { mapname: string; amount: number; respawnTime?: number }[] | null;
}

/** Output of "7 - Fetch Monster Drops.py". `cardDrops` maps card id -> drop fraction. */
export type RawMonsterDrops = Record<
  string,
  { name?: string | null; cardDrops?: Record<string, number> }
>;

// ---- helpers ------------------------------------------------------------

/** Korean, Japanese or Chinese characters: text that is not usable as the English name. */
const CJK = /[぀-ヿ㐀-鿿가-힣]/;
export const isLatinText = (text: string | null | undefined): text is string =>
  !!text && text.trim() !== '' && !CJK.test(text);

const SOCKET_POSITION_ALIASES: Record<string, SocketPosition> = {
  weapon: 'weapon',
  武器: 'weapon',
  무기: 'weapon',
  armor: 'armor',
  鎧: 'armor',
  shield: 'shield',
  盾: 'shield',
  headgear: 'headgear',
  helm: 'headgear',
  helmet: 'headgear',
  兜: 'headgear',
  garment: 'garment',
  肩にかける物: 'garment',
  걸칠것: 'garment',
  shoes: 'footgear',
  shoe: 'footgear',
  footwear: 'footgear',
  靴: 'footgear',
  신발: 'footgear',
  accessory: 'accessory',
  アクセサリー: 'accessory',
  all: 'all',
  全ての部位: 'all',
};

/** "Accessory (Left)", "Accessary(Right)", "armor", "靴" ... -> a Socket Position. */
export function normalizeSocketPosition(raw: string | null | undefined): SocketPosition {
  if (!raw) return 'unknown';
  const key = raw.trim().toLowerCase();
  if (key.startsWith('accessory') || key.startsWith('accessary')) return 'accessory';
  return SOCKET_POSITION_ALIASES[key] ?? 'unknown';
}

/** "Equip : ^777777weapon^000000" or "Equipped on : Shield" in an effect text -> a Socket Position. */
export function socketPositionFromText(text: string | null | undefined): SocketPosition {
  const match = /Equip(?:ped on|ment)?\s*:\s*(?:\^[0-9a-f]{6})?\s*([A-Za-z]+)/i.exec(text ?? '');
  return match?.[1] ? normalizeSocketPosition(match[1]) : 'unknown';
}

/** "QE_PORING" -> "Qe Poring". Used only when no English monster name exists. */
export function prettifyDbName(dbname: string): string {
  return dbname
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const toInt = (value: unknown): number | undefined => {
  const n = typeof value === 'number' ? value : Number.parseInt(String(value), 10);
  return Number.isFinite(n) ? n : undefined;
};

// ---- cards --------------------------------------------------------------

const PLACEHOLDER_NAME = /^Item #\d+$/;

export interface NormalizedCards {
  cards: Card[];
  names: Locale['cards'];
  albums: Album[];
  albumNames: Locale['albums'];
  excluded: DataReport['excludedCards'];
  unknownSocketPosition: number[];
  cardNamesNotLatin: number[];
  duplicateAlbumEntriesMerged: number;
}

export function normalizeCards(
  raw: Record<string, RawCard>,
  monsterDrops: RawMonsterDrops = {},
): NormalizedCards {
  // Invert monster drops once: card id -> monster id -> rate.
  const rates = new Map<string, Map<string, number>>();
  for (const [monsterId, entry] of Object.entries(monsterDrops)) {
    for (const [cardId, rate] of Object.entries(entry.cardDrops ?? {})) {
      if (!rates.has(cardId)) rates.set(cardId, new Map());
      rates.get(cardId)?.set(monsterId, rate);
    }
  }

  const out: NormalizedCards = {
    cards: [],
    names: {},
    albums: [],
    albumNames: {},
    excluded: [],
    unknownSocketPosition: [],
    cardNamesNotLatin: [],
    duplicateAlbumEntriesMerged: 0,
  };
  const albumIds = new Set<number>();

  for (const key of Object.keys(raw).sort((a, b) => Number(a) - Number(b))) {
    const card = raw[key];
    if (!card) continue;
    const id = Number(key);

    // A card with no name has no data at all (the API returned nothing for it).
    if (!card.name) {
      out.excluded.push({
        id,
        reason: 'no data in card_data.json (re-run "2 - Process Cards.py")',
      });
      continue;
    }
    // Divine Pride answers "Item #<id>" for ids it has no real item for (unreleased).
    if (PLACEHOLDER_NAME.test(card.name)) {
      out.excluded.push({ id, reason: 'Divine Pride has only a placeholder name ("Item #id")' });
      continue;
    }

    const classResult = CardClassSchema.safeParse(card.type);
    if (!classResult.success) {
      out.excluded.push({ id, reason: `unknown Card Class "${String(card.type)}"` });
      continue;
    }

    // Monster Sources (+ drop rate when script 7 has been run).
    const monsterSources = (card.dropFrom ?? []).map((monsterId) => {
      const dropRate = rates.get(key)?.get(monsterId);
      return {
        kind: 'monster' as const,
        monsterId: Number(monsterId),
        ...(dropRate === undefined ? {} : { dropRate }),
      };
    });

    // Card Album Sources. The same album can appear several times with different
    // chances; keep the highest (assumption: they are variants of the same album entry).
    const albumEntries = new Map<number, number>();
    for (const entry of card.dropsFromItem ?? []) {
      const previous = albumEntries.get(entry.sourceId);
      if (previous !== undefined) out.duplicateAlbumEntriesMerged += 1;
      albumEntries.set(entry.sourceId, Math.max(previous ?? 0, entry.chance));
      if (!albumIds.has(entry.sourceId)) {
        albumIds.add(entry.sourceId);
        out.albums.push({ id: entry.sourceId });
      }
      if (entry.sourceName && !out.albumNames[String(entry.sourceId)]) {
        out.albumNames[String(entry.sourceId)] = { name: entry.sourceName };
      }
    }
    const itemSources = [...albumEntries].map(([itemId, chance]) => ({
      kind: 'item' as const,
      itemId,
      chance,
    }));

    let socketPosition = normalizeSocketPosition(card.compositionPos);
    if (socketPosition === 'unknown') {
      socketPosition = socketPositionFromText(`${card.description ?? ''}
${card.originalDescription ?? ''}`);
    }
    if (socketPosition === 'unknown') out.unknownSocketPosition.push(id);
    if (!isLatinText(card.name)) out.cardNamesNotLatin.push(id);

    const suffix = card.cardSuffix || card.cardPrefix || undefined;
    out.cards.push({
      id,
      ...(card.aegisName ? { aegisName: card.aegisName } : {}),
      class: classResult.data,
      socketPosition,
      ...(suffix ? { suffix } : {}),
      sources: [...monsterSources, ...itemSources],
      ...(card.dateAdded ? { dateAdded: card.dateAdded } : {}),
      art: `card/original/${id}.bmp`,
    });
    out.names[key] = { name: card.name.trim(), description: (card.description ?? '').trim() };
  }

  out.albums.sort((a, b) => a.id - b.id);
  return out;
}

// ---- monsters and maps --------------------------------------------------

export interface NormalizedMonsters {
  monsters: Monster[];
  names: Locale['monsters'];
  namedFromDbname: number[];
}

export function normalizeMonsters(
  raw: Record<string, RawMonster>,
  monsterDrops: RawMonsterDrops = {},
): NormalizedMonsters {
  const out: NormalizedMonsters = { monsters: [], names: {}, namedFromDbname: [] };

  for (const key of Object.keys(raw).sort((a, b) => Number(a) - Number(b))) {
    const monster = raw[key];
    if (!monster) continue;
    const id = Number(key);
    const dbname = monster.dbname || `MONSTER_${id}`;

    const elementName = typeof monster.element === 'string' ? monster.element : undefined;
    const elementLevel = toInt(monster.elementLevel);
    const level = toInt(monster.level);

    out.monsters.push({
      id,
      dbname,
      ...(level === undefined ? {} : { level }),
      mvp: Boolean(monster.mvp),
      ...(elementName && elementLevel
        ? { element: { name: elementName, level: elementLevel } }
        : {}),
      spawns: (monster.spawn ?? []).map((s) => ({
        mapId: s.mapname,
        amount: s.amount,
        ...(s.respawnTime === undefined ? {} : { respawnMs: s.respawnTime }),
      })),
    });

    // English name: fresh API name > old name if Latin > mock from the db name.
    const fresh = monsterDrops[key]?.name;
    let name: string;
    if (isLatinText(fresh)) name = fresh.trim();
    else if (isLatinText(monster.name)) name = monster.name.trim();
    else {
      name = prettifyDbName(dbname);
      out.namedFromDbname.push(id);
    }
    out.names[key] = { name };
  }
  return out;
}

export function normalizeMaps(raw: Record<string, { id: string; title?: string | null }>): {
  maps: GameMap[];
  names: Locale['maps'];
} {
  const maps: GameMap[] = [];
  const names: Locale['maps'] = {};
  for (const key of Object.keys(raw).sort()) {
    const map = raw[key];
    if (!map) continue;
    maps.push({ id: map.id });
    names[map.id] = { name: map.title?.trim() || map.id };
  }
  return { maps, names };
}
