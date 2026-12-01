import type { CardClass } from './schema';

/** Frames that have their own background raster. `book` and `old` borrow the normal frame. */
export type Frame =
  'normal' | 'mvp' | 'boss' | 'sealed' | 'enhanced' | 'event' | 'collab' | 'essence' | 'morocc';

export interface CardFrame {
  frame: Frame;
  /** `book` and `old` have no background of their own, so they get a badge (PLAN.md section 4). */
  badge?: 'book' | 'old';
  /** `bar`: name and id along the top. `banner`: name centred in a banner (essence, morocc). */
  titleLayout: 'bar' | 'banner';
  /** Essence and morocc Art is a full-card illustration, so it is not cropped by the mask. */
  masked: boolean;
}

export function cardFrame(cardClass: CardClass): CardFrame {
  switch (cardClass) {
    case 'book':
    case 'old':
      return { frame: 'normal', badge: cardClass, titleLayout: 'bar', masked: true };
    case 'essence':
    case 'morocc':
      return { frame: cardClass, titleLayout: 'banner', masked: false };
    default:
      return { frame: cardClass, titleLayout: 'bar', masked: true };
  }
}

/**
 * The app shows the WebP made from each Card's Art (`npm run art`); the BMP named in
 * `card.art` stays the source of truth. "card/original/4001.bmp" -> "card/webp/4001.webp".
 */
export function webArtPath(art: string): string {
  return art.replace(/^card\/original\/(.+)\.bmp$/i, 'card/webp/$1.webp');
}

/** The 2x upscaled Art (`npm run art`): "card/original/4001.bmp" -> "card/webp-2x/4001.webp". */
export function upscaledArtPath(art: string): string {
  return art.replace(/^card\/original\/(.+)\.bmp$/i, 'card/webp-2x/$1.webp');
}

export const CARD_SIZES = ['xs', 'sm', 'md', 'lg'] as const;
export type CardSize = (typeof CARD_SIZES)[number];

/** A Card is designed at 300x400 and scaled. */
export const CARD_WIDTH = 300;
export const CARD_HEIGHT = 400;
export const CARD_SIZE_SCALE: Record<CardSize, number> = { xs: 0.5, sm: 0.6, md: 1, lg: 1.5 };

export function isCardSize(value: string | null): value is CardSize {
  return CARD_SIZES.some((s) => s === value);
}

export interface EffectSegment {
  text: string;
  /** CSS colour from a `^RRGGBB` code; absent for default-coloured text. */
  color?: string;
}

/** Splits effect text on the client's `^RRGGBB` colour codes. `^000000` resets to the default. */
export function parseEffect(description: string): EffectSegment[] {
  const segments: EffectSegment[] = [];
  let color: string | undefined;
  let last = 0;
  for (const match of description.matchAll(/\^([0-9a-f]{6})/gi)) {
    const text = description.slice(last, match.index);
    if (text) segments.push(color ? { text, color } : { text });
    const hex = match[1]!.toLowerCase();
    color = hex === '000000' ? undefined : `#${hex}`;
    last = match.index + match[0].length;
  }
  const rest = description.slice(last);
  if (rest) segments.push(color ? { text: rest, color } : { text: rest });
  return segments;
}
