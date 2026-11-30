/**
 * The Card List the detail page steps through. Whichever view shows a list of Cards (the Album,
 * later a favorites tab) calls `setActiveCardList` whenever its list changes.
 */
let active: readonly number[] = [];

export function setActiveCardList(ids: readonly number[]): void {
  active = ids;
}

export function getActiveCardList(): readonly number[] {
  return active;
}
