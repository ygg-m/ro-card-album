import type { Card, Monster } from './schema';

/** A drop rate is a fraction (0.002 = 0.2 %). */
export function formatDropRate(rate: number): string {
  if (rate <= 0) return '0%';
  const percent = rate * 100;
  if (percent < 0.01) return '<0.01%';
  const digits = percent >= 10 ? 0 : percent >= 1 ? 1 : 2;
  return `${Number(percent.toFixed(digits))}%`;
}

export function formatDuration(ms: number): string {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return seconds % 60 ? `${minutes}m ${seconds % 60}s` : `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  return minutes % 60 ? `${hours}h ${minutes % 60}m` : `${hours}h`;
}

export interface DroppedBy {
  monster: Monster;
  /** Absent when no rate is known. */
  dropRate?: number;
}

export interface FoundIn {
  albumId: number;
  /** Divine Pride's weight inside the album, not a percentage. */
  chance: number;
}

/** "Dropped by" and "Found in" for one Card. Unknown monsters are skipped. */
export function cardSources(
  card: Card,
  monstersById: ReadonlyMap<number, Monster>,
): { droppedBy: DroppedBy[]; foundIn: FoundIn[] } {
  const droppedBy: DroppedBy[] = [];
  const foundIn: FoundIn[] = [];
  for (const source of card.sources) {
    if (source.kind === 'item') {
      foundIn.push({ albumId: source.itemId, chance: source.chance });
      continue;
    }
    const monster = monstersById.get(source.monsterId);
    if (!monster) continue;
    droppedBy.push(
      source.dropRate === undefined ? { monster } : { monster, dropRate: source.dropRate },
    );
  }
  // Highest rate first; unknown rates last; stable by monster id.
  droppedBy.sort((a, b) => (b.dropRate ?? -1) - (a.dropRate ?? -1) || a.monster.id - b.monster.id);
  foundIn.sort((a, b) => b.chance - a.chance || a.albumId - b.albumId);
  return { droppedBy, foundIn };
}

export interface MapSpawn {
  mapId: string;
  /** Total monsters across all spawn entries on this map. */
  amount: number;
  /** Shortest respawn among the entries, when known. */
  respawnMs?: number;
}

/** Collapse a monster's repeated spawn entries into one row per map, busiest first. */
export function groupSpawns(monster: Monster): MapSpawn[] {
  const byMap = new Map<string, MapSpawn>();
  for (const spawn of monster.spawns) {
    const existing = byMap.get(spawn.mapId);
    if (!existing) {
      byMap.set(spawn.mapId, {
        mapId: spawn.mapId,
        amount: spawn.amount,
        ...(spawn.respawnMs === undefined ? {} : { respawnMs: spawn.respawnMs }),
      });
      continue;
    }
    existing.amount += spawn.amount;
    if (spawn.respawnMs !== undefined) {
      existing.respawnMs = Math.min(existing.respawnMs ?? spawn.respawnMs, spawn.respawnMs);
    }
  }
  return [...byMap.values()].sort((a, b) => b.amount - a.amount || a.mapId.localeCompare(b.mapId));
}

export interface ReverseIndex {
  /** Cards each Source Monster drops, with the rate, best first. */
  byMonster: Map<number, { card: Card; dropRate?: number }[]>;
  /** Cards each Card Album yields. */
  byAlbum: Map<number, Card[]>;
}

/** The reverse index of Sources (PLAN.md M4): Source -> Cards. */
export function buildReverseIndex(cards: readonly Card[]): ReverseIndex {
  const byMonster: ReverseIndex['byMonster'] = new Map();
  const byAlbum: ReverseIndex['byAlbum'] = new Map();
  for (const card of cards) {
    for (const source of card.sources) {
      if (source.kind === 'monster') {
        const list = byMonster.get(source.monsterId) ?? [];
        list.push(source.dropRate === undefined ? { card } : { card, dropRate: source.dropRate });
        byMonster.set(source.monsterId, list);
      } else {
        const list = byAlbum.get(source.itemId) ?? [];
        list.push(card);
        byAlbum.set(source.itemId, list);
      }
    }
  }
  for (const list of byMonster.values()) {
    list.sort((a, b) => (b.dropRate ?? -1) - (a.dropRate ?? -1) || a.card.id - b.card.id);
  }
  return { byMonster, byAlbum };
}
