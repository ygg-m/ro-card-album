/**
 * A Card List is an ordered sequence of Card ids a detail page can step through: the Album's
 * current results today, a favorites tab later.
 */
export interface Neighbors {
  previous?: number;
  next?: number;
}

/** The ids before and after `id` in `list`. Empty when `id` is not in the list. */
export function neighbors(list: readonly number[], id: number): Neighbors {
  const at = list.indexOf(id);
  if (at < 0) return {};
  const result: Neighbors = {};
  const previous = list[at - 1];
  const next = list[at + 1];
  if (previous !== undefined) result.previous = previous;
  if (next !== undefined) result.next = next;
  return result;
}
