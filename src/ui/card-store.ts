import { buildReverseIndex } from '../model/detail';
import type { ReverseIndex } from '../model/detail';
import type { Card, Monster } from '../model/schema';
import cardsJson from '../data/cards.json';
import monstersJson from '../data/monsters.json';
import en from '../data/locales/en.json';

const cards = new Map((cardsJson as Card[]).map((c) => [c.id, c]));
const text = en.cards as Record<string, { name: string; description: string }>;

export function getAllCards(): readonly Card[] {
  return [...cards.values()];
}

export function getMonsters(): readonly Monster[] {
  return monstersJson as Monster[];
}

export function getCardTexts(): Readonly<Record<string, { name: string; description: string }>> {
  return text;
}

const monstersById = new Map(getMonsters().map((m) => [m.id, m]));

export function getMonster(id: number): Monster | undefined {
  return monstersById.get(id);
}

export function getMonstersById(): ReadonlyMap<number, Monster> {
  return monstersById;
}

export function getMonsterName(id: number): string | undefined {
  return (en.monsters as Record<string, { name: string }>)[String(id)]?.name;
}

export function getAlbumName(id: number): string | undefined {
  return (en.albums as Record<string, { name: string }>)[String(id)]?.name;
}

export function getMapName(id: string): string | undefined {
  return (en.maps as Record<string, { name: string }>)[id]?.name;
}

let reverseIndex: ReverseIndex | undefined;
export function getReverseIndex(): ReverseIndex {
  reverseIndex ??= buildReverseIndex(getAllCards());
  return reverseIndex;
}

export function getCard(id: number): Card | undefined {
  return cards.get(id);
}

/** English only for now; Locale switching arrives in M5. */
export function getCardText(id: number): { name: string; description: string } | undefined {
  return text[String(id)];
}

const artLoaders = import.meta.glob<string>('../assets/card/original/*.bmp', {
  query: '?url',
  import: 'default',
});

/** Resolves to the Art URL, or undefined when the file is not part of the build. */
export async function getArtUrl(card: Card): Promise<string | undefined> {
  return artLoaders[`../assets/${card.art}`]?.();
}

const spriteLoaders = import.meta.glob<string>('../assets/sprites/monster/*.png', {
  query: '?url',
  import: 'default',
});
const iconLoaders = import.meta.glob<string>('../assets/items/*.png', {
  query: '?url',
  import: 'default',
});
const mapLoaders = import.meta.glob<string>('../assets/maps/original/*.png', {
  query: '?url',
  import: 'default',
});

export const getSpriteUrl = (monsterId: number) =>
  spriteLoaders[`../assets/sprites/monster/${monsterId}.png`]?.();
export const getItemIconUrl = (itemId: number) => iconLoaders[`../assets/items/${itemId}.png`]?.();
export const getMapImageUrl = (mapId: string) =>
  mapLoaders[`../assets/maps/original/${mapId}.png`]?.();
