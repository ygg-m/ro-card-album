import { describe, expect, it } from 'vitest';
import { byDistanceFrom, isFastScroll, scrollSpeed } from './scroll';

describe('scrollSpeed', () => {
  it('is px per second, in either direction', () => {
    expect(scrollSpeed({ y: 0, t: 0 }, { y: 100, t: 100 })).toBe(1000);
    expect(scrollSpeed({ y: 500, t: 0 }, { y: 400, t: 50 })).toBe(2000);
  });

  it('is zero with no previous sample or no elapsed time', () => {
    expect(scrollSpeed(undefined, { y: 10, t: 10 })).toBe(0);
    expect(scrollSpeed({ y: 0, t: 5 }, { y: 10, t: 5 })).toBe(0);
  });
});

describe('isFastScroll', () => {
  it('separates reading speed from flinging', () => {
    expect(isFastScroll(300)).toBe(false);
    expect(isFastScroll(5000)).toBe(true);
  });
});

describe('byDistanceFrom', () => {
  it('puts the cells nearest the viewport centre first without mutating the input', () => {
    const cells = [{ y: 900 }, { y: 150 }, { y: 520 }, { y: -300 }];
    const sorted = byDistanceFrom(cells, (c) => c.y, 500);
    expect(sorted.map((c) => c.y)).toEqual([520, 150, 900, -300]);
    expect(cells.map((c) => c.y)).toEqual([900, 150, 520, -300]);
  });
});
