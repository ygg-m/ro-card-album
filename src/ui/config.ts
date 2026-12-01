import { DEFAULT_CONFIG, parseConfig, serializeConfig } from '../model/config';
import type { Config } from '../model/config';

const STORAGE_KEY = 'ro-card-album.config';

let current: Config = DEFAULT_CONFIG;
try {
  current = parseConfig(localStorage.getItem(STORAGE_KEY));
} catch {
  // Storage can be blocked; the defaults apply for this visit.
}

const listeners = new Set<(config: Config) => void>();

export const getConfig = (): Config => current;

export function setConfig(patch: Partial<Config>): void {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(STORAGE_KEY, serializeConfig(current));
  } catch {
    // Remembering is a convenience only.
  }
  for (const listener of listeners) listener(current);
}

/** Returns a function that stops listening. */
export function onConfigChange(listener: (config: Config) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
