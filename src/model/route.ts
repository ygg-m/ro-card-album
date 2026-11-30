/** Hash routes: `#/` (Album), `#/card/4001`, `#/monster/1002`, `#/settings`. */
export type Route =
  | { page: 'album' }
  | { page: 'settings' }
  | { page: 'card'; id: number }
  | { page: 'monster'; id: number };

export function parseRoute(hash: string): Route {
  if (/^#?\/settings\/?$/.test(hash)) return { page: 'settings' };
  const match = /^#?\/(card|monster)\/(\d+)\/?$/.exec(hash);
  if (match) {
    const id = Number(match[2]);
    if (id > 0) return { page: match[1] === 'card' ? 'card' : 'monster', id };
  }
  return { page: 'album' };
}

export function routeHref(route: Route): string {
  if (route.page === 'album') return '#/';
  if (route.page === 'settings') return '#/settings';
  return `#/${route.page}/${route.id}`;
}

const DIVINE_PRIDE = 'https://www.divine-pride.net/database';

/** External links (PLAN.md section 11). Card and Card Album are both items. */
export function divinePrideItemUrl(itemId: number): string {
  return `${DIVINE_PRIDE}/item/${itemId}`;
}

export function divinePrideMonsterUrl(monsterId: number): string {
  return `${DIVINE_PRIDE}/monster/${monsterId}`;
}
