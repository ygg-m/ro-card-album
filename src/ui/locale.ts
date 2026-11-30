import { BASE_LOCALE, resolveLocale, translate } from '../model/i18n';
import type { LocaleId } from '../model/i18n';
import type { Locale } from '../model/schema';

const STORAGE_KEY = 'ro-card-album.lang';

let current: LocaleId = BASE_LOCALE;
let overlay: Partial<Locale> = {};

const loaders = import.meta.glob<{ default: Partial<Locale> }>([
  '../data/locales/*.json',
  '!../data/locales/en.json', // English is bundled with the app
]);

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Pick the Locale and load its data. English is bundled; others load on demand. */
export async function initLocale(): Promise<void> {
  current = resolveLocale(
    new URLSearchParams(location.search).get('lang'),
    readStored(),
    navigator.languages ?? [],
  );
  document.documentElement.lang = current;
  if (current === BASE_LOCALE) return;
  const load = loaders[`../data/locales/${current}.json`];
  overlay = load ? (await load()).default : {};
}

export const getLocale = (): LocaleId => current;

/** Names, effects and other text in the active Locale; Cards it lacks fall back to English. */
export const getOverlay = (): Partial<Locale> => overlay;

export function t(key: string, vars?: Record<string, string | number>): string {
  return translate(current, key, vars);
}

/** Remember the choice, put it in the URL (so it is shareable) and reload. */
export function setLocale(next: LocaleId): void {
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Remembering is a convenience; the URL still carries the choice.
  }
  const params = new URLSearchParams(location.search);
  params.set('lang', next);
  // The query string changed, so this navigation reloads the page.
  location.assign(`${location.pathname}?${params}${location.hash}`);
}
