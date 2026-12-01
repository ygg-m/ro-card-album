import { buildReverseIndex } from '../model/detail';
import type { ReverseIndex } from '../model/detail';
import { upscaledArtPath, webArtPath } from '../model/card-view';
import type { Card, Monster } from '../model/schema';
import cardsJson from '../data/cards.json';
import monstersJson from '../data/monsters.json';
import en from '../data/locales/en.json';
import { getOverlay } from './locale';

interface CardText {
  name: string;
  description: string;
}

const cards = new Map((cardsJson as Card[]).map((c) => [c.id, c]));
const baseText = en.cards as Record<string, CardText>;

export function getAllCards(): readonly Card[] {
  return [...cards.values()];
}

export function getMonsters(): readonly Monster[] {
  return monstersJson as Monster[];
}

/** English text, the fallback for anything a Locale lacks. */
export function getBaseCardTexts(): Readonly<Record<string, CardText>> {
  return baseText;
}

/** Text in the active Locale, with English filling the gaps. */
let mergedText: Record<string, CardText> | undefined;
export function getCardTexts(): Readonly<Record<string, CardText>> {
  mergedText ??= { ...baseText, ...getOverlay().cards };
  return mergedText;
}

const monstersById = new Map(getMonsters().map((m) => [m.id, m]));

export function getMonster(id: number): Monster | undefined {
  return monstersById.get(id);
}

export function getMonstersById(): ReadonlyMap<number, Monster> {
  return monstersById;
}

type Names = Record<string, { name: string }>;
const name = (overlay: Names | undefined, base: unknown, key: string): string | undefined =>
  overlay?.[key]?.name ?? (base as Names)[key]?.name;

export const getMonsterName = (id: number) => name(getOverlay().monsters, en.monsters, String(id));
export const getAlbumName = (id: number) => name(getOverlay().albums, en.albums, String(id));
export const getMapName = (id: string) => name(getOverlay().maps, en.maps, id);

let reverseIndex: ReverseIndex | undefined;
export function getReverseIndex(): ReverseIndex {
  reverseIndex ??= buildReverseIndex(getAllCards());
  return reverseIndex;
}

export function getCard(id: number): Card | undefined {
  return cards.get(id);
}

export function getCardText(id: number): CardText | undefined {
  return getCardTexts()[String(id)];
}

// Eager: one chunk of plain URL strings, so showing a Card needs no extra module request.
const artUrls = import.meta.glob<string>('../assets/card/webp/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
});

// Upscaled Art is optional: with no such folder the glob is empty and the normal Art is used.
const upscaledUrls = import.meta.glob<string>('../assets/card/webp-2x/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
});

/** The Art URL, or undefined when the file is not part of the build. */
export function getArtUrl(card: Card, upscaled = false): string | undefined {
  return (
    (upscaled ? upscaledUrls[`../assets/${upscaledArtPath(card.art)}`] : undefined) ??
    artUrls[`../assets/${webArtPath(card.art)}`]
  );
}

// Eager URL lookups: a lazy glob would emit one tiny JS chunk per file.
const spriteUrls = import.meta.glob<string>('../assets/sprites/monster/*.png', {
  query: '?url',
  import: 'default',
  eager: true,
});
const iconUrls = import.meta.glob<string>('../assets/items/*.png', {
  query: '?url',
  import: 'default',
  eager: true,
});
const mapUrls = import.meta.glob<string>('../assets/maps/original/*.png', {
  query: '?url',
  import: 'default',
  eager: true,
});

export const getSpriteUrl = (monsterId: number) =>
  spriteUrls[`../assets/sprites/monster/${monsterId}.png`];
export const getItemIconUrl = (itemId: number) => iconUrls[`../assets/items/${itemId}.png`];
export const getMapImageUrl = (mapId: string) => mapUrls[`../assets/maps/original/${mapId}.png`];
