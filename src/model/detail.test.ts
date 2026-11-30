import { describe, expect, it } from 'vitest';
import {
  buildReverseIndex,
  cardSources,
  formatDropRate,
  formatDuration,
  groupSpawns,
} from './detail';
import { divinePrideItemUrl, divinePrideMonsterUrl, parseRoute, routeHref } from './route';
import type { Card, Monster } from './schema';

const monster = (id: number, spawns: Monster['spawns'] = []): Monster => ({
  id,
  dbname: `M${id}`,
  mvp: false,
  spawns,
});

const card = (id: number, sources: Card['sources']): Card => ({
  id,
  class: 'normal',
  socketPosition: 'armor',
  sources,
  art: `card/original/${id}.bmp`,
});

describe('routes', () => {
  it('parses card and monster routes', () => {
    expect(parseRoute('#/card/4001')).toEqual({ page: 'card', id: 4001 });
    expect(parseRoute('#/monster/1002/')).toEqual({ page: 'monster', id: 1002 });
    expect(parseRoute('#/settings')).toEqual({ page: 'settings' });
  });

  it('falls back to the Album for anything else', () => {
    for (const hash of ['', '#', '#/', '#/card/', '#/card/abc', '#/card/0', '#/nope/1']) {
      expect(parseRoute(hash)).toEqual({ page: 'album' });
    }
  });

  it('builds hrefs that parse back', () => {
    for (const route of [
      { page: 'album' },
      { page: 'settings' },
      { page: 'card', id: 4001 },
      { page: 'monster', id: 1002 },
    ] as const) {
      expect(parseRoute(routeHref(route))).toEqual(route);
    }
  });

  it('builds Divine Pride links', () => {
    expect(divinePrideItemUrl(4001)).toBe('https://www.divine-pride.net/database/item/4001');
    expect(divinePrideMonsterUrl(1002)).toBe('https://www.divine-pride.net/database/monster/1002');
  });
});

describe('formatting', () => {
  it('formats drop rates as percentages', () => {
    expect(formatDropRate(0.0001)).toBe('0.01%');
    expect(formatDropRate(0.00002)).toBe('<0.01%');
    expect(formatDropRate(0.002)).toBe('0.2%');
    expect(formatDropRate(0.015)).toBe('1.5%');
    expect(formatDropRate(0.25)).toBe('25%');
    expect(formatDropRate(0)).toBe('0%');
  });

  it('formats durations', () => {
    expect(formatDuration(5000)).toBe('5s');
    expect(formatDuration(120000)).toBe('2m');
    expect(formatDuration(90000)).toBe('1m 30s');
    expect(formatDuration(5400000)).toBe('1h 30m');
  });
});

describe('cardSources', () => {
  const monsters = new Map([1, 2, 3].map((id) => [id, monster(id)]));

  it('splits Sources and orders drops by rate, unknown last', () => {
    const c = card(4001, [
      { kind: 'monster', monsterId: 1 },
      { kind: 'monster', monsterId: 2, dropRate: 0.01 },
      { kind: 'monster', monsterId: 3, dropRate: 0.05 },
      { kind: 'item', itemId: 616, chance: 5 },
      { kind: 'item', itemId: 617, chance: 9 },
    ]);
    const { droppedBy, foundIn } = cardSources(c, monsters);
    expect(droppedBy.map((d) => d.monster.id)).toEqual([3, 2, 1]);
    expect(foundIn.map((f) => f.albumId)).toEqual([617, 616]);
  });

  it('skips monsters that are not in the data', () => {
    const c = card(4001, [{ kind: 'monster', monsterId: 99 }]);
    expect(cardSources(c, monsters).droppedBy).toEqual([]);
  });
});

describe('groupSpawns', () => {
  it('merges entries per map and keeps the shortest respawn', () => {
    const m = monster(1, [
      { mapId: 'a', amount: 5, respawnMs: 10000 },
      { mapId: 'b', amount: 30, respawnMs: 5000 },
      { mapId: 'a', amount: 20, respawnMs: 5000 },
      { mapId: 'c', amount: 1 },
    ]);
    expect(groupSpawns(m)).toEqual([
      { mapId: 'b', amount: 30, respawnMs: 5000 },
      { mapId: 'a', amount: 25, respawnMs: 5000 },
      { mapId: 'c', amount: 1 },
    ]);
  });
});

describe('buildReverseIndex', () => {
  it('maps monsters and albums back to their Cards', () => {
    const cards = [
      card(1, [
        { kind: 'monster', monsterId: 7, dropRate: 0.01 },
        { kind: 'item', itemId: 616, chance: 1 },
      ]),
      card(2, [{ kind: 'monster', monsterId: 7, dropRate: 0.05 }]),
      card(3, [{ kind: 'monster', monsterId: 7 }]),
    ];
    const { byMonster, byAlbum } = buildReverseIndex(cards);
    expect(byMonster.get(7)?.map((e) => e.card.id)).toEqual([2, 1, 3]);
    expect(byAlbum.get(616)?.map((c) => c.id)).toEqual([1]);
    expect(byMonster.get(8)).toBeUndefined();
  });
});
