/** The index one step from `current` in a list of `length` choices, or null when that is past either end. */
export function stepIndex(current: number, delta: number, length: number): number | null {
  const next = current + delta;
  return next < 0 || next >= length ? null : next;
}

/** Whether a "−" (prev) and a "+" (next) button can still move from `current`. */
export function stepAvailability(
  current: number,
  length: number,
): { prev: boolean; next: boolean } {
  return { prev: current > 0, next: current < length - 1 };
}
