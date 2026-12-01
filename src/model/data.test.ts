import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { webArtPath } from './card-view';
import { AlbumSchema, CardSchema, GameMapSchema, LocaleSchema, MonsterSchema } from './schema';

/**
 * Checks the committed output of `npm run data` (src/data). If these fail after a
 * data refresh, read src/data/report.json and fix the source in "Python Scripts/".
 */
const DATA = join(import.meta.dirname, '..', 'data');
const ASSETS = join(import.meta.dirname, '..', 'assets');
const load = (file: string): unknown => JSON.parse(readFileSync(join(DATA, file), 'utf8'));

const cards = z.array(CardSchema).parse(load('cards.json'));
const monsters = z.array(MonsterSchema).parse(load('monsters.json'));
const albums = z.array(AlbumSchema).parse(load('albums.json'));
const maps = z.array(GameMapSchema).parse(load('maps.json'));
const en = LocaleSchema.parse(load('locales/en.json'));
const ptBr = LocaleSchema.parse(load('locales/pt-BR.json'));

describe('cards.json', () => {
  it('has the expected number of cards', () => {
    // 1,292 in the source minus 15 with no usable data (see report.json).
    expect(cards.length).toBeGreaterThan(1250);
    expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
  });

  it('gives every card a name in the base Locale', () => {
    for (const card of cards) {
      expect(en.cards[String(card.id)]?.name, `card ${card.id}`).toBeTruthy();
    }
  });

  it('has Art on disk for every card', () => {
    const missing = cards.filter((c) => !existsSync(join(ASSETS, c.art))).map((c) => c.id);
    expect(missing).toEqual([]);
  });

  it('has a WebP (npm run art) for every Card, which is what the app shows', () => {
    const missing = cards
      .filter((c) => !existsSync(join(ASSETS, webArtPath(c.art))))
      .map((c) => c.id);
    expect(missing).toEqual([]);
  });

  it('has a map image for every map a Source Monster spawns on', () => {
    const missing = maps
      .map((m) => m.id)
      .filter((id) => !existsSync(join(ASSETS, 'maps', 'original', `${id}.png`)));
    expect(missing).toEqual([]);
  });

  it('resolves every Source Monster and Card Album', () => {
    const monsterIds = new Set(monsters.map((m) => m.id));
    const albumIds = new Set(albums.map((a) => a.id));
    for (const card of cards) {
      for (const source of card.sources) {
        if (source.kind === 'monster') expect(monsterIds.has(source.monsterId)).toBe(true);
        else expect(albumIds.has(source.itemId)).toBe(true);
      }
    }
  });

  it('gives most cards at least one Source', () => {
    const without = cards.filter((c) => c.sources.length === 0);
    // Event and collab cards may have none; the bound keeps a data regression visible.
    expect(without.length).toBeLessThan(cards.length * 0.2);
  });
});

describe('monsters.json and maps.json', () => {
  it('resolves every spawn map', () => {
    const mapIds = new Set(maps.map((m) => m.id));
    for (const monster of monsters) {
      for (const spawn of monster.spawns) expect(mapIds.has(spawn.mapId)).toBe(true);
    }
  });

  it('names every monster, map and album in the base Locale', () => {
    for (const m of monsters)
      expect(en.monsters[String(m.id)]?.name, `monster ${m.id}`).toBeTruthy();
    for (const m of maps) expect(en.maps[m.id]?.name, `map ${m.id}`).toBeTruthy();
    for (const a of albums) expect(en.albums[String(a.id)]?.name, `album ${a.id}`).toBeTruthy();
  });
});

describe('pt-BR Locale', () => {
  it('only has entries for cards that exist', () => {
    const ids = new Set(cards.map((c) => String(c.id)));
    for (const id of Object.keys(ptBr.cards)) expect(ids.has(id), `card ${id}`).toBe(true);
  });
});

describe('report.json', () => {
  // A data refresh may fix gaps but must not add new ones. When a refresh improves a number,
  // lower the limit here so the gain is kept.
  const report = load('report.json') as {
    excludedCards: unknown[];
    unknownSocketPosition: unknown[];
    cardNamesNotLatin: unknown[];
    monstersNamedFromDbname: unknown[];
    ptBrCoverage: { have: number; total: number };
  };

  it('does not get worse than the known gaps', () => {
    expect(report.excludedCards.length).toBeLessThanOrEqual(15);
    expect(report.unknownSocketPosition.length).toBeLessThanOrEqual(46);
    expect(report.cardNamesNotLatin.length).toBeLessThanOrEqual(57);
    expect(report.monstersNamedFromDbname.length).toBeLessThanOrEqual(32);
    expect(report.ptBrCoverage.total - report.ptBrCoverage.have).toBeLessThanOrEqual(3);
  });
});
