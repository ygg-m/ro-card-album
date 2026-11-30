export const THEMES = ['auto', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

const STORAGE_KEY = 'ro-card-album.theme';

export function getTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return THEMES.find((t) => t === stored) ?? 'auto';
  } catch {
    return 'auto';
  }
}

/** `auto` follows the system; the CSS reads `data-theme` only for an explicit choice. */
export function applyTheme(theme: Theme): void {
  if (theme === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}

const listeners = new Set<(theme: Theme) => void>();

/** Lets other controls (the header switcher) follow a change made elsewhere. */
export function onThemeChange(listener: (theme: Theme) => void): void {
  listeners.add(listener);
}

export function setTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Remembering is a convenience only.
  }
  applyTheme(theme);
  for (const listener of listeners) listener(theme);
}
