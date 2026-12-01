import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONFIG,
  parseConfig,
  resolveAlbumCardSize,
  resolveDetailCardSize,
  resolveFiltersOpen,
  serializeConfig,
} from './config';

describe('parseConfig', () => {
  it('returns the defaults for nothing, garbage or non-objects', () => {
    expect(parseConfig(null)).toEqual(DEFAULT_CONFIG);
    expect(parseConfig('{nope')).toEqual(DEFAULT_CONFIG);
    expect(parseConfig('42')).toEqual(DEFAULT_CONFIG);
    expect(parseConfig('null')).toEqual(DEFAULT_CONFIG);
  });

  it('drops unknown values but keeps valid ones', () => {
    expect(parseConfig('{"albumCardSize":"md","detailCardSize":"huge","filters":"open"}')).toEqual({
      albumCardSize: 'md',
      detailCardSize: 'auto',
      filters: 'open',
      cardFrame: 'on',
      cardSocket: 'on',
      cardEffect: 'on',
      detailUpscaled: 'on',
      albumUpscaled: 'off',
      detailTilt: 'on',
      detailGlow: 'on',
    });
  });

  it('round-trips and stores only what differs from the defaults', () => {
    expect(serializeConfig(DEFAULT_CONFIG)).toBe('{}');
    const config = { ...DEFAULT_CONFIG, filters: 'closed' as const };
    expect(serializeConfig(config)).toBe('{"filters":"closed"}');
    expect(parseConfig(serializeConfig(config))).toEqual(config);
  });
});

describe('resolve', () => {
  it('follows the screen width on auto and ignores it otherwise', () => {
    expect(resolveAlbumCardSize('auto', false)).toBe('sm');
    expect(resolveAlbumCardSize('auto', true)).toBe('xs');
    expect(resolveAlbumCardSize('md', true)).toBe('md');
    expect(resolveDetailCardSize('auto', false)).toBe('lg');
    expect(resolveDetailCardSize('auto', true)).toBe('md');
    expect(resolveDetailCardSize('lg', true)).toBe('lg');
    expect(resolveFiltersOpen('auto', false)).toBe(true);
    expect(resolveFiltersOpen('auto', true)).toBe(false);
    expect(resolveFiltersOpen('closed', false)).toBe(false);
    expect(resolveFiltersOpen('open', true)).toBe(true);
  });
});
