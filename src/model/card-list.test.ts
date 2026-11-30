import { describe, expect, it } from 'vitest';
import { neighbors } from './card-list';

describe('neighbors', () => {
  const list = [4001, 4002, 4003];

  it('returns both sides in the middle of the list', () => {
    expect(neighbors(list, 4002)).toEqual({ previous: 4001, next: 4003 });
  });

  it('omits the side that has no target', () => {
    expect(neighbors(list, 4001)).toEqual({ next: 4002 });
    expect(neighbors(list, 4003)).toEqual({ previous: 4002 });
    expect(neighbors([4001], 4001)).toEqual({});
  });

  it('returns nothing when the card is not in the list', () => {
    expect(neighbors(list, 9999)).toEqual({});
    expect(neighbors([], 4001)).toEqual({});
  });
});
