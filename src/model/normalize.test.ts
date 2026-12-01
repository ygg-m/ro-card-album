import { describe, expect, it } from 'vitest';
import {
  isLatinText,
  normalizeCards,
  normalizeMonsters,
  normalizeSocketPosition,
  socketPositionFromText,
  prettifyDbName,
  type RawCard,
} from './normalize';

describe('normalizeSocketPosition', () => {
  it.each([
    ['Weapon', 'weapon'],
    ['武器', 'weapon'],
    ['Shoes', 'footgear'],
    ['Footwear', 'footgear'],
    ['靴', 'footgear'],
    ['Accessory (Left)', 'accessory'],
    ['Accessary(Right)', 'accessory'],
    ['armor', 'armor'],
    ['Helm', 'headgear'],
    ['肩にかける物', 'garment'],
    ['全ての部位', 'all'],
    ['card', 'unknown'],
    [null, 'unknown'],
    [undefined, 'unknown'],
  ])('%s -> %s', (raw, expected) => {
    expect(normalizeSocketPosition(raw)).toBe(expected);
  });
});

describe('text helpers', () => {
  it('detects non-Latin names', () => {
    expect(isLatinText('Poring Card')).toBe(true);
    expect(isLatinText('포링 카드')).toBe(false);
    expect(isLatinText('ルドカード')).toBe(false);
    expect(isLatinText(null)).toBe(false);
  });

  it('prettifies db names', () => {
    expect(prettifyDbName('QE_PORING')).toBe('Qe Poring');
  });
});

const raw = (over: Partial<RawCard> = {}): RawCard => ({
  id: '4001',
  aegisName: 'Poring_Card',
  name: 'Poring Card',
  description: 'Luk +2\n',
  type: 'normal',
  compositionPos: 'Armor',
  cardSuffix: 'Lucky',
  dateAdded: '2012-08-09',
  dropFrom: ['1002'],
  dropsFromItem: [
    { sourceId: 12691, sourceName: 'Armor Card Album', chance: 134 },
    { sourceId: 12691, sourceName: 'Armor Card Album', chance: 1 },
  ],
  ...over,
});

describe('normalizeCards', () => {
  it('builds a Card with monster and album Sources', () => {
    const { cards, names, albums, albumNames } = normalizeCards({ '4001': raw() });
    expect(cards).toEqual([
      {
        id: 4001,
        aegisName: 'Poring_Card',
        class: 'normal',
        socketPosition: 'armor',
        suffix: 'Lucky',
        sources: [
          { kind: 'monster', monsterId: 1002 },
          { kind: 'item', itemId: 12691, chance: 134 },
        ],
        dateAdded: '2012-08-09',
        art: 'card/original/4001.bmp',
      },
    ]);
    expect(names['4001']).toEqual({ name: 'Poring Card', description: 'Luk +2' });
    expect(albums).toEqual([{ id: 12691 }]);
    expect(albumNames['12691']?.name).toBe('Armor Card Album');
  });

  it('merges duplicate album entries keeping the highest chance', () => {
    const result = normalizeCards({ '4001': raw() });
    expect(result.duplicateAlbumEntriesMerged).toBe(1);
  });

  it('treats a prefix as the Suffix', () => {
    const { cards } = normalizeCards({
      '4001': raw({ cardSuffix: null, cardPrefix: 'Hard' }),
    });
    expect(cards[0]?.suffix).toBe('Hard');
  });

  it('attaches drop rates from monster drops', () => {
    const { cards } = normalizeCards(
      { '4001': raw({ dropsFromItem: [] }) },
      { '1002': { name: 'Poring', cardDrops: { '4001': 0.002 } } },
    );
    expect(cards[0]?.sources).toEqual([{ kind: 'monster', monsterId: 1002, dropRate: 0.002 }]);
  });

  it('excludes cards without a name and unknown classes', () => {
    const { cards, excluded } = normalizeCards({
      '4611': raw({ id: '4611', name: null }),
      '4612': raw({ id: '4612', type: 'rune' }),
    });
    expect(cards).toEqual([]);
    expect(excluded.map((e) => e.id)).toEqual([4611, 4612]);
  });

  it('excludes placeholder "Item #id" names', () => {
    const { cards, excluded } = normalizeCards({ '4611': raw({ id: '4611', name: 'Item #4611' }) });
    expect(cards).toEqual([]);
    expect(excluded.map((e) => e.id)).toEqual([4611]);
  });

  it('keeps cards that have no aegisName', () => {
    const { cards } = normalizeCards({ '4001': raw({ aegisName: '' }) });
    expect(cards[0]?.aegisName).toBeUndefined();
  });
});

describe('normalizeMonsters', () => {
  const base = {
    id: 1002,
    dbname: 'PORING',
    name: 'Poring',
    level: 1,
    mvp: 0,
    element: 'Water',
    elementLevel: '1',
  };

  it('normalizes element, spawns and mvp', () => {
    const { monsters } = normalizeMonsters({
      '1002': { ...base, spawn: [{ mapname: 'gef_fild00', amount: 34, respawnTime: 5000 }] },
    });
    expect(monsters[0]).toEqual({
      id: 1002,
      dbname: 'PORING',
      level: 1,
      mvp: false,
      element: { name: 'Water', level: 1 },
      spawns: [{ mapId: 'gef_fild00', amount: 34, respawnMs: 5000 }],
    });
  });

  it('drops an element whose level is unknown', () => {
    const { monsters } = normalizeMonsters({ '1002': { ...base, elementLevel: 'Unknown' } });
    expect(monsters[0]?.element).toBeUndefined();
  });

  it('prefers the fresh English name, then a Latin old name, then the db name', () => {
    const { names, namedFromDbname } = normalizeMonsters(
      {
        '1': { ...base, id: 1, dbname: 'A', name: '포링' },
        '2': { ...base, id: 2, dbname: 'B', name: 'Old Name' },
        '3': { ...base, id: 3, dbname: 'QE_C', name: '포링' },
      },
      { '1': { name: 'Fresh' } },
    );
    expect(names['1']?.name).toBe('Fresh');
    expect(names['2']?.name).toBe('Old Name');
    expect(names['3']?.name).toBe('Qe C');
    expect(namedFromDbname).toEqual([3]);
  });
});

describe('socketPositionFromText', () => {
  it('reads the position from the effect text', () => {
    expect(socketPositionFromText('ATK + 15.\nEquip : ^777777weapon^000000')).toBe('weapon');
    expect(socketPositionFromText('Type : Card\nEquipped on : ^777777Shield^000000')).toBe(
      'shield',
    );
    expect(socketPositionFromText('Equipped on : Accessory')).toBe('accessory');
  });

  it('is unknown when the text has no position', () => {
    expect(socketPositionFromText('equipment is refined to +15 or above')).toBe('unknown');
    expect(socketPositionFromText(null)).toBe('unknown');
  });
});
