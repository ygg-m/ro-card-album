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

export function getMonsterName(id: number): string | undefined {
  return (en.monsters as Record<string, { name: string }>)[String(id)]?.name;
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
