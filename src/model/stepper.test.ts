import { describe, expect, it } from 'vitest';
import { stepAvailability, stepIndex } from './stepper';

describe('stepIndex', () => {
  it('moves one step either way', () => {
    expect(stepIndex(1, 1, 4)).toBe(2);
    expect(stepIndex(1, -1, 4)).toBe(0);
  });

  it('returns null past either end', () => {
    expect(stepIndex(0, -1, 4)).toBeNull();
    expect(stepIndex(3, 1, 4)).toBeNull();
    expect(stepIndex(0, 1, 0)).toBeNull();
  });
});

describe('stepAvailability', () => {
  it('disables prev at the start and next at the end', () => {
    expect(stepAvailability(0, 3)).toEqual({ prev: false, next: true });
    expect(stepAvailability(1, 3)).toEqual({ prev: true, next: true });
    expect(stepAvailability(2, 3)).toEqual({ prev: true, next: false });
  });

  it('disables both for a single choice', () => {
    expect(stepAvailability(0, 1)).toEqual({ prev: false, next: false });
  });
});
