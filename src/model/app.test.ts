import { describe, expect, it } from 'vitest';
import { appTitle } from './app';

describe('app', () => {
  it('has a title', () => {
    expect(appTitle).toBe('RO Card Album');
  });
});
