import type { CardSize } from './card-view';

/** Config choices that depend on the screen width are `auto`. */
export const ALBUM_CARD_SIZES = ['auto', 'xs', 'sm', 'md'] as const;
export const DETAIL_CARD_SIZES = ['auto', 'md', 'lg'] as const;
export const FILTERS_MODES = ['auto', 'open', 'closed'] as const;

export type AlbumCardSize = (typeof ALBUM_CARD_SIZES)[number];
export type DetailCardSize = (typeof DETAIL_CARD_SIZES)[number];
export type FiltersMode = (typeof FILTERS_MODES)[number];

/** Device-local choices that are not part of the Album's URL state. Theme and Locale keep their own storage. */
export interface Config {
  albumCardSize: AlbumCardSize;
  detailCardSize: DetailCardSize;
  filters: FiltersMode;
}

export const DEFAULT_CONFIG: Config = {
  albumCardSize: 'auto',
  detailCardSize: 'auto',
  filters: 'auto',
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
