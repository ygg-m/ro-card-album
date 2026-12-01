import type { CardSize } from './card-view';

/** Config choices that depend on the screen width are `auto`. */
export const ALBUM_CARD_SIZES = ['auto', 'xs', 'sm', 'md', 'lg'] as const;
export const DETAIL_CARD_SIZES = ['auto', 'md', 'lg'] as const;
export const FILTERS_MODES = ['auto', 'open', 'closed'] as const;

export const LAYER_MODES = ['on', 'off'] as const;
export type LayerMode = (typeof LAYER_MODES)[number];

/** An on/off choice that is not about a card layer. */
export type Toggle = LayerMode;

export type AlbumCardSize = (typeof ALBUM_CARD_SIZES)[number];
export type DetailCardSize = (typeof DETAIL_CARD_SIZES)[number];
export type FiltersMode = (typeof FILTERS_MODES)[number];

/** Device-local choices that are not part of the Album's URL state. Theme and Locale keep their own storage. */
export interface Config {
  albumCardSize: AlbumCardSize;
  detailCardSize: DetailCardSize;
  filters: FiltersMode;
  /** Card layers: the frame (borders, background, name), the Socket Position badge, the effect text. */
  cardFrame: LayerMode;
  cardSocket: LayerMode;
  cardEffect: LayerMode;
  /** Use the 2x upscaled Art (larger files; only exists for Cards that were upscaled). */
  detailUpscaled: Toggle;
  albumUpscaled: Toggle;
  /** The detail Card leans toward the pointer. When off, `detailGlow` is what follows it. */
  detailTilt: Toggle;
  /** Without tilt: a glow that trails the pointer a little behind it. */
  detailGlow: Toggle;
}

export const DEFAULT_CONFIG: Config = {
  albumCardSize: 'auto',
  detailCardSize: 'auto',
  filters: 'auto',
  cardFrame: 'on',
  cardSocket: 'on',
  cardEffect: 'on',
  detailUpscaled: 'on',
  albumUpscaled: 'off',
  detailTilt: 'on',
  detailGlow: 'on',
};

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.find((a) => a === value) ?? fallback;
}

/** Parse the stored JSON. Missing, unknown or malformed values fall back to the defaults. */
export function parseConfig(raw: string | null): Config {
  let data: Record<string, unknown> = {};
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === 'object') data = parsed as Record<string, unknown>;
  } catch {
    // Corrupt storage is the same as no storage.
  }
  return {
    albumCardSize: pick(data.albumCardSize, ALBUM_CARD_SIZES, DEFAULT_CONFIG.albumCardSize),
    detailCardSize: pick(data.detailCardSize, DETAIL_CARD_SIZES, DEFAULT_CONFIG.detailCardSize),
    filters: pick(data.filters, FILTERS_MODES, DEFAULT_CONFIG.filters),
    cardFrame: pick(data.cardFrame, LAYER_MODES, DEFAULT_CONFIG.cardFrame),
    cardSocket: pick(data.cardSocket, LAYER_MODES, DEFAULT_CONFIG.cardSocket),
    cardEffect: pick(data.cardEffect, LAYER_MODES, DEFAULT_CONFIG.cardEffect),
    detailUpscaled: pick(data.detailUpscaled, LAYER_MODES, DEFAULT_CONFIG.detailUpscaled),
    albumUpscaled: pick(data.albumUpscaled, LAYER_MODES, DEFAULT_CONFIG.albumUpscaled),
    detailTilt: pick(data.detailTilt, LAYER_MODES, DEFAULT_CONFIG.detailTilt),
    detailGlow: pick(data.detailGlow, LAYER_MODES, DEFAULT_CONFIG.detailGlow),
  };
}

/** Only the values that differ from the defaults are stored. */
export function serializeConfig(config: Config): string {
  const changed = Object.entries(config).filter(
    ([key, value]) => value !== DEFAULT_CONFIG[key as keyof Config],
  );
  return JSON.stringify(Object.fromEntries(changed));
}

/** The Album shows small Cards, extra small on phones; the detail page shows large ones, medium on phones. */
export function resolveAlbumCardSize(choice: AlbumCardSize, narrow: boolean): CardSize {
  return choice === 'auto' ? (narrow ? 'xs' : 'sm') : choice;
}

export function resolveDetailCardSize(choice: DetailCardSize, narrow: boolean): CardSize {
  return choice === 'auto' ? (narrow ? 'md' : 'lg') : choice;
}

/** Filters start open on wide screens and collapsed on phones unless chosen. */
export function resolveFiltersOpen(choice: FiltersMode, narrow: boolean): boolean {
  return choice === 'auto' ? !narrow : choice === 'open';
}
