import { describe, expect, it } from 'vitest';
import { EMPTY_QUERY, buildIndex, queryAlbum } from './album';
import type { AlbumQuery } from './album';
import type { Card, Monster } from './schema';

function card(id: number, extra: Partial<Card> = {}): Card {
  return {
    id,
    class: 'normal',
    socketPosition: 'armor',
    sources: [],
    art: `card/original/${id}.bmp`,
    ...extra,
  };
}

function monster(id: number, element?: string): Monster {
  return {
    id,
    dbname: `M${id}`,
    mvp: false,
    spawns: [],
    ...(element ? { element: { name: element, level: 1 } } : {}),
  };
}

const cards: Card[] = [
  card(4001, {
    suffix: 'Lucky',
    dateAdded: '2012-08-09',
    sources: [{ kind: 'monster', monsterId: 1 }],
  }),
  card(4002, {
    class: 'mvp',
    socketPosition: 'weapon',
    dateAdded: '2015-01-01',
    sources: [{ kind: 'monster', monsterId: 2 }],
  }),
  card(4003, {
    class: 'boss',
    socketPosition: 'shield',
    sources: [{ kind: 'item', itemId: 99, chance: 1 }],
  }),
  card(4004, { dateAdded: '2020-05-05', sources: [{ kind: 'monster', monsterId: 1 }] }),
];
const text = {
  '4001': { name: 'Poring Card', description: '^FF0000Luk +2^000000\nCrit + 1' },
  '4002': { name: 'Púpa Card', description: 'ATK + 10\nMax HP + 100' },
  '4003': { name: 'Zeta Card', description: 'MATK + 5\nCast delay -2%' },
  '4004': { name: 'Alpha Card', description: 'Hit + 3' },
};
const monsters = [monster(1, 'Water'), monster(2, 'Fire')];
const index = buildIndex(cards, text, monsters);

const ids = (q: Partial<AlbumQuery>) =>
  queryAlbum(index, { ...EMPTY_QUERY, ...q }).map((c) => c.id);

describe('queryAlbum filters', () => {
  it('returns every Card for the empty query, by id', () => {
    expect(ids({})).toEqual([4001, 4002, 4003, 4004]);
  });

  it('searches name and effect, ignoring case, accents and colour codes', () => {
    expect(ids({ text: 'pupa' })).toEqual([4002]);
    expect(ids({ text: 'LUK +2' })).toEqual([4001]);
    expect(ids({ text: '^FF0000' })).toEqual([]);
  });

  it('filters by Card Class and Socket Position, combining with AND', () => {
    expect(ids({ classes: ['mvp', 'boss'] })).toEqual([4002, 4003]);
    expect(ids({ positions: ['weapon'] })).toEqual([4002]);
    expect(ids({ classes: ['mvp'], positions: ['shield'] })).toEqual([]);
  });

  it('filters by Source Monster element, monster and Source kind', () => {
    expect(ids({ elements: ['Water'] })).toEqual([4001, 4004]);
    expect(ids({ elements: ['Water', 'Fire'] })).toEqual([4001, 4002, 4004]);
    expect(ids({ monsterId: 2 })).toEqual([4002]);
    expect(ids({ sourceKinds: ['item'] })).toEqual([4003]);
  });

  it('filters by Suffix substring', () => {
    expect(ids({ suffix: 'luck' })).toEqual([4001]);
  });

  it('filters by effect keyword, requiring all chosen', () => {
    expect(ids({ keywords: ['crit'] })).toEqual([4001]);
    expect(ids({ keywords: ['atk'] })).toEqual([4002]);
    expect(ids({ keywords: ['matk'] })).toEqual([4003]);
    expect(ids({ keywords: ['atk', 'maxhp'] })).toEqual([4002]);
    expect(ids({ keywords: ['atk', 'crit'] })).toEqual([]);
    expect(ids({ keywords: ['cast'] })).toEqual([4003]);
  });
});

describe('queryAlbum sorting', () => {
  it('sorts by name', () => {
    expect(ids({ sort: 'name' })).toEqual([4004, 4001, 4002, 4003]);
  });

  it('sorts by date, newest first, undated last', () => {
    expect(ids({ sort: 'date' })).toEqual([4004, 4002, 4001, 4003]);
  });

  it('sorts by Card Class order, then id', () => {
    expect(ids({ sort: 'class' })).toEqual([4001, 4004, 4002, 4003]);
  });
});

describe('buildIndex Locales', () => {
  it('searches the active Locale but derives keywords from the base text', () => {
    const pt = { '4001': { name: 'Cartão Poring', description: 'Sorte +2' } };
    const localized = buildIndex(cards, pt, monsters, text);
    const run = (q: Partial<AlbumQuery>) =>
      queryAlbum(localized, { ...EMPTY_QUERY, ...q }).map((c) => c.id);
    expect(run({ text: 'cartao' })).toEqual([4001]);
    expect(run({ text: 'poring card' })).toEqual([]);
    expect(run({ keywords: ['crit'] })).toEqual([4001]);
    // Cards missing from the Locale fall back to the base text.
    expect(run({ text: 'alpha' })).toEqual([4004]);
  });
});
