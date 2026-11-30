/**
 * npm run data
 *
 * Turns the raw Divine Pride JSON kept in "Python Scripts/" into the validated,
 * language-neutral app data in src/data/:
 *
 *   cards.json, monsters.json, albums.json, maps.json
 *   locales/en.json      base Locale (cards, monsters, albums, maps)
 *   locales/pt-BR.json   cards only; anything missing falls back to English
 *   report.json          what could not be fixed (read it after every run)
 *
 * Inputs (all in "Python Scripts/"):
 *   card_data.json, monster_data.json, map_data.json   required
 *   monster_drops.json   optional, from "7 - Fetch Monster Drops.py" (drop rates + English names)
 *   locales/pt-BR.json   optional, from "6 - Fetch Locale.py"
 *
 * Every output is checked with the zod schemas in src/model/schema.ts and the
 * script fails (writing nothing) if a Source Monster or Card Album cannot be resolved.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import {
  normalizeCards,
  normalizeMaps,
  normalizeMonsters,
  type RawCard,
  type RawMonster,
  type RawMonsterDrops,
} from '../src/model/normalize';
import {
  AlbumSchema,
  CardSchema,
  GameMapSchema,
  LocaleSchema,
  MonsterSchema,
  type DataReport,
  type Locale,
} from '../src/model/schema';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(ROOT, 'Python Scripts');
const OUT = join(ROOT, 'src', 'data');

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const readOptional = <T>(path: string): T | undefined =>
  existsSync(path) ? readJson<T>(path) : undefined;
const writeJson = (path: string, data: unknown): void => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 1) + '\n', 'utf8');
};

const rawCards = readJson<Record<string, RawCard>>(join(RAW, 'card_data.json'));
const rawMonsters = readJson<Record<string, RawMonster>>(join(RAW, 'monster_data.json'));
const rawMaps = readJson<Record<string, { id: string; title?: string }>>(
  join(RAW, 'map_data.json'),
);
const drops = readOptional<RawMonsterDrops>(join(RAW, 'monster_drops.json'));
const ptBrRaw = readOptional<Record<string, { name: string; description: string }>>(
  join(RAW, 'locales', 'pt-BR.json'),
);

const cardResult = normalizeCards(rawCards, drops);
const monsterResult = normalizeMonsters(rawMonsters, drops);
const mapResult = normalizeMaps(rawMaps);

const cards = z.array(CardSchema).parse(cardResult.cards);
const monsters = z.array(MonsterSchema).parse(monsterResult.monsters);
const albums = z.array(AlbumSchema).parse(cardResult.albums);
const maps = z.array(GameMapSchema).parse(mapResult.maps);

// Referential integrity: every Source Monster, Card Album and spawn map must exist.
const monsterIds = new Set(monsters.map((m) => m.id));
const albumIds = new Set(albums.map((a) => a.id));
const mapIds = new Set(maps.map((m) => m.id));
const problems: string[] = [];
for (const card of cards) {
  for (const source of card.sources) {
    if (source.kind === 'monster' && !monsterIds.has(source.monsterId))
      problems.push(`card ${card.id}: unknown Source Monster ${source.monsterId}`);
    if (source.kind === 'item' && !albumIds.has(source.itemId))
      problems.push(`card ${card.id}: unknown Card Album ${source.itemId}`);
  }
}
for (const monster of monsters) {
  for (const spawn of monster.spawns) {
    if (!mapIds.has(spawn.mapId))
      problems.push(`monster ${monster.id}: unknown map ${spawn.mapId}`);
  }
}
if (problems.length > 0) {
  console.error(problems.slice(0, 20).join('\n'));
  throw new Error(`${problems.length} unresolved references; nothing written.`);
}

const en: Locale = LocaleSchema.parse({
  cards: cardResult.names,
  monsters: monsterResult.names,
  albums: cardResult.albumNames,
  maps: mapResult.names,
});

// pt-BR: keep only entries for cards that exist and have a name.
const ptBrCards: Locale['cards'] = {};
for (const card of cards) {
  const entry = ptBrRaw?.[String(card.id)];
  if (entry?.name)
    ptBrCards[String(card.id)] = { name: entry.name, description: entry.description };
}
const ptBr = LocaleSchema.parse({ cards: ptBrCards });

const report: DataReport = {
  excludedCards: cardResult.excluded,
  unknownSocketPosition: cardResult.unknownSocketPosition,
  cardNamesNotLatin: cardResult.cardNamesNotLatin,
  monstersNamedFromDbname: monsterResult.namedFromDbname,
  monstersWithoutDropRate: cards
    .flatMap((c) => c.sources)
    .filter((s) => s.kind === 'monster' && s.dropRate === undefined).length,
  duplicateAlbumEntriesMerged: cardResult.duplicateAlbumEntriesMerged,
  ptBrCoverage: { have: Object.keys(ptBrCards).length, total: cards.length },
};

writeJson(join(OUT, 'cards.json'), cards);
writeJson(join(OUT, 'monsters.json'), monsters);
writeJson(join(OUT, 'albums.json'), albums);
writeJson(join(OUT, 'maps.json'), maps);
writeJson(join(OUT, 'locales', 'en.json'), en);
writeJson(join(OUT, 'locales', 'pt-BR.json'), ptBr);
writeJson(join(OUT, 'report.json'), report);

console.log(
  `cards ${cards.length} (excluded ${report.excludedCards.length}), monsters ${monsters.length}, ` +
    `albums ${albums.length}, maps ${maps.length}`,
);
console.log(
  `pt-BR ${report.ptBrCoverage.have}/${report.ptBrCoverage.total}; ` +
    `Source Monster entries without drop rate: ${report.monstersWithoutDropRate}; ` +
    `monster names mocked from db name: ${report.monstersNamedFromDbname.length}`,
);
