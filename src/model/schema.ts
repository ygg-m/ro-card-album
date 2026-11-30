import { z } from 'zod';

/**
 * Language-neutral data model (PLAN.md section 4). Vocabulary follows GLOSSARY.md.
 * Names and effect texts live in locale files, never in these types.
 */

export const CARD_CLASSES = [
  'normal',
  'mvp',
  'boss',
  'sealed',
  'essence',
  'book',
  'event',
  'collab',
  'old',
  'enhanced',
  'morocc',
] as const;
export const CardClassSchema = z.enum(CARD_CLASSES);
export type CardClass = z.infer<typeof CardClassSchema>;

/**
 * Glossary lists seven positions. The data also has "all" (fits any equipment) and
 * some cards whose position could not be determined ("unknown").
 */
export const SOCKET_POSITIONS = [
  'weapon',
  'armor',
  'shield',
  'headgear',
  'garment',
  'footgear',
  'accessory',
  'all',
  'unknown',
] as const;
export const SocketPositionSchema = z.enum(SOCKET_POSITIONS);
export type SocketPosition = z.infer<typeof SocketPositionSchema>;

/** A Source Monster. `dropRate` is a fraction (0.002 = 0.2 %); absent when not fetched yet. */
const MonsterSourceSchema = z.object({
  kind: z.literal('monster'),
  monsterId: z.number().int().positive(),
  dropRate: z.number().min(0).max(1).optional(),
});

/** A Card Album. `chance` is Divine Pride's integer weight inside the album, not a percentage. */
const ItemSourceSchema = z.object({
  kind: z.literal('item'),
  itemId: z.number().int().positive(),
  chance: z.number().int().nonnegative(),
});

export const SourceSchema = z.discriminatedUnion('kind', [MonsterSourceSchema, ItemSourceSchema]);
export type Source = z.infer<typeof SourceSchema>;

export const CardSchema = z.object({
  id: z.number().int().positive(),
  /** Missing for newer cards that Divine Pride has no aegis name for yet. */
  aegisName: z.string().min(1).optional(),
  class: CardClassSchema,
  socketPosition: SocketPositionSchema,
  /** Divine Pride has both "prefix" and "suffix" cards; the glossary calls both Suffix. */
  suffix: z.string().min(1).optional(),
  sources: z.array(SourceSchema),
  /** ISO date (YYYY-MM-DD). Missing for ~2 % of cards. */
  dateAdded: z.iso.date().optional(),
  /** Art path relative to the assets folder, e.g. "card/original/4001.bmp". */
  art: z.string().min(1),
});
export type Card = z.infer<typeof CardSchema>;

export const MonsterSchema = z.object({
  id: z.number().int().positive(),
  dbname: z.string().min(1),
  level: z.number().int().nonnegative().optional(),
  mvp: z.boolean(),
  element: z.object({ name: z.string().min(1), level: z.number().int().positive() }).optional(),
  spawns: z.array(
    z.object({
      mapId: z.string().min(1),
      amount: z.number().int().nonnegative(),
      respawnMs: z.number().int().nonnegative().optional(),
    }),
  ),
});
export type Monster = z.infer<typeof MonsterSchema>;

export const GameMapSchema = z.object({ id: z.string().min(1) });
export type GameMap = z.infer<typeof GameMapSchema>;

/** A Card Album (or scroll) that yields cards. */
export const AlbumSchema = z.object({ id: z.number().int().positive() });
export type Album = z.infer<typeof AlbumSchema>;

/** One Locale. English is the base; other Locales may lack entries and fall back to English. */
export const LocaleSchema = z.object({
  cards: z.record(z.string(), z.object({ name: z.string().min(1), description: z.string() })),
  monsters: z.record(z.string(), z.object({ name: z.string().min(1) })).default({}),
  albums: z.record(z.string(), z.object({ name: z.string().min(1) })).default({}),
  maps: z.record(z.string(), z.object({ name: z.string().min(1) })).default({}),
});
export type Locale = z.infer<typeof LocaleSchema>;

/** What the normalizer could not fix. Written to src/data/report.json for humans. */
export interface DataReport {
  excludedCards: { id: number; reason: string }[];
  unknownSocketPosition: number[];
  cardNamesNotLatin: number[];
  monstersNamedFromDbname: number[];
  monstersWithoutDropRate: number;
  duplicateAlbumEntriesMerged: number;
  ptBrCoverage: { have: number; total: number };
}
