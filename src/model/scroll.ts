export interface ScrollSample {
  /** Scroll offset in px. */
  y: number;
  /** Timestamp in ms. */
  t: number;
}

/** Above this the user is flinging the page, not reading it. */
export const FAST_SCROLL_PX_PER_S = 900;

/** Scroll speed in px/s between two samples; 0 when there is nothing to compare. */
export function scrollSpeed(previous: ScrollSample | undefined, next: ScrollSample): number {
  if (!previous) return 0;
  const dt = next.t - previous.t;
  if (dt <= 0) return 0;
  return (Math.abs(next.y - previous.y) / dt) * 1000;
}

export function isFastScroll(speed: number): boolean {
  return speed >= FAST_SCROLL_PX_PER_S;
}

/**
 * Order cells so the ones closest to the middle of the viewport load first.
 * `centers` are the cells' vertical centres, `viewportCenter` the viewport's.
 */
export function byDistanceFrom<T>(
  items: readonly T[],
  centerOf: (item: T) => number,
  viewportCenter: number,
): T[] {
  return [...items].sort(
    (a, b) => Math.abs(centerOf(a) - viewportCenter) - Math.abs(centerOf(b) - viewportCenter),
  );
}
