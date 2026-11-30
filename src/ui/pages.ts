import { cardSources, formatDropRate, formatDuration, groupSpawns } from '../model/detail';
import { socketLabel } from '../model/card-view';
import { divinePrideItemUrl, divinePrideMonsterUrl, routeHref } from '../model/route';
import {
  getAlbumName,
  getCard,
  getCardText,
  getItemIconUrl,
  getMapImageUrl,
  getMapName,
  getMonster,
  getMonsterName,
  getMonstersById,
  getReverseIndex,
  getSpriteUrl,
} from './card-store';
import { effectNodes, h, loadImage } from './dom';
import './ro-card';

const capitalize = (s: string) => (s === 'mvp' ? 'MVP' : s.charAt(0).toUpperCase() + s.slice(1));

const back = () =>
  h('a', { class: 'back', href: routeHref({ page: 'album' }), textContent: '← Back to the album' });

function externalLink(href: string, label: string): HTMLAnchorElement {
  return h('a', {
    class: 'external',
    href,
    target: '_blank',
    rel: 'noopener noreferrer',
    textContent: `${label} ↗`,
  });
}

function sprite(monsterId: number, className = 'sprite'): HTMLImageElement {
  const img = h('img', { class: className, alt: '' });
  loadImage(img, getSpriteUrl(monsterId));
  return img;
}

function property(label: string, value: string | Node): HTMLElement[] {
  return [h('dt', { textContent: label }), h('dd', {}, value)];
}

function notFound(what: string): HTMLElement {
  return h(
    'section',
    { class: 'page' },
    back(),
    h('p', { class: 'empty', textContent: `${what} not found.` }),
  );
}

/** Mini card link used on the monster page. */
function cardLink(id: number, rate?: number): HTMLElement {
  const link = h('a', { class: 'mini', href: routeHref({ page: 'card', id }) });
  const card = document.createElement('ro-card');
  card.setAttribute('card-id', String(id));
  card.setAttribute('size', 'sm');
  link.append(card);
  if (rate !== undefined)
    link.append(h('span', { class: 'rate', textContent: formatDropRate(rate) }));
  return link;
}

export function renderCardPage(id: number): HTMLElement {
  const card = getCard(id);
  const text = getCardText(id);
  if (!card || !text) return notFound('Card');

  const { droppedBy, foundIn } = cardSources(card, getMonstersById());

  const big = document.createElement('ro-card');
  big.setAttribute('card-id', String(id));
  big.setAttribute('size', 'lg');

  const properties = h('dl', { class: 'props' });
  properties.append(
    ...property('Card Class', capitalize(card.class)),
    ...property('Socket Position', socketLabel(card.socketPosition)),
    ...(card.suffix ? property('Suffix', card.suffix) : []),
    ...(card.dateAdded ? property('Added', card.dateAdded) : []),
    ...property('Id', String(card.id)),
  );

  const effect = h('p', { class: 'effect-text' }, ...effectNodes(text.description));

  const dropped = h('section', {}, h('h2', { textContent: `Dropped by (${droppedBy.length})` }));
  if (droppedBy.length === 0)
    dropped.append(h('p', { class: 'muted', textContent: 'No known monsters.' }));
  const droppedList = h('ul', { class: 'sources' });
  for (const { monster, dropRate } of droppedBy) {
    const maps = groupSpawns(monster).slice(0, 3);
    droppedList.append(
      h(
        'li',
        {},
        sprite(monster.id),
        h(
          'div',
          { class: 'grow' },
          h('a', {
            href: routeHref({ page: 'monster', id: monster.id }),
            textContent: getMonsterName(monster.id) ?? monster.dbname,
          }),
          h('span', { class: 'muted', textContent: ` #${monster.id}` }),
          ...(monster.mvp ? [h('span', { class: 'tag', textContent: 'MVP' })] : []),
          h('div', {
            class: 'muted',
            textContent: [
              monster.element ? `${monster.element.name} ${monster.element.level}` : '',
              maps.length
                ? maps.map((m) => `${getMapName(m.mapId) ?? m.mapId} ×${m.amount}`).join(', ')
                : 'No known spawns',
            ]
              .filter(Boolean)
              .join(' · '),
          }),
        ),
        h('span', {
          class: 'rate',
          textContent: dropRate === undefined ? '—' : formatDropRate(dropRate),
        }),
      ),
    );
  }
  dropped.append(droppedList);

  const found = h('section', {}, h('h2', { textContent: `Found in (${foundIn.length})` }));
  if (foundIn.length === 0)
    found.append(h('p', { class: 'muted', textContent: 'No Card Albums.' }));
  const foundList = h('ul', { class: 'sources' });
  for (const { albumId, chance } of foundIn) {
    const icon = h('img', { class: 'icon', alt: '' });
    loadImage(icon, getItemIconUrl(albumId));
    foundList.append(
      h(
        'li',
        {},
        icon,
        h(
          'div',
          { class: 'grow' },
          externalLink(divinePrideItemUrl(albumId), getAlbumName(albumId) ?? `Item ${albumId}`),
        ),
        h('span', { class: 'muted', textContent: `weight ${chance}` }),
      ),
    );
  }
  found.append(foundList);

  return h(
    'section',
    { class: 'page' },
    back(),
    h(
      'div',
      { class: 'detail' },
      big,
      h(
        'div',
        { class: 'info' },
        h('h1', { textContent: text.name }),
        properties,
        effect,
        h('p', {}, externalLink(divinePrideItemUrl(id), 'Divine Pride')),
        dropped,
        found,
      ),
    ),
  );
}

export function renderMonsterPage(id: number): HTMLElement {
  const monster = getMonster(id);
  if (!monster) return notFound('Monster');

  const name = getMonsterName(id) ?? monster.dbname;
  const properties = h('dl', { class: 'props' });
  properties.append(
    ...(monster.level !== undefined ? property('Level', String(monster.level)) : []),
    ...(monster.element
      ? property('Element', `${monster.element.name} ${monster.element.level}`)
      : []),
    ...property('Id', String(id)),
  );

  const spawns = groupSpawns(monster);
  const maps = h('ul', { class: 'maps' });
  for (const spawn of spawns) {
    const image = h('img', { class: 'map', alt: '' });
    loadImage(image, getMapImageUrl(spawn.mapId));
    maps.append(
      h(
        'li',
        {},
        image,
        h('strong', { textContent: getMapName(spawn.mapId) ?? spawn.mapId }),
        h('span', { class: 'muted', textContent: spawn.mapId }),
        h('span', {
          textContent:
            `×${spawn.amount}` +
            (spawn.respawnMs === undefined ? '' : ` · respawn ${formatDuration(spawn.respawnMs)}`),
        }),
      ),
    );
  }

  const drops = getReverseIndex().byMonster.get(id) ?? [];
  const cards = h('div', { class: 'mini-grid' });
  for (const { card, dropRate } of drops) cards.append(cardLink(card.id, dropRate));

  return h(
    'section',
    { class: 'page' },
    back(),
    h(
      'div',
      { class: 'monster-head' },
      sprite(id, 'sprite big-sprite'),
      h(
        'div',
        {},
        h(
          'h1',
          { textContent: name },
          ...(monster.mvp ? [h('span', { class: 'tag', textContent: 'MVP' })] : []),
        ),
        properties,
        h('p', {}, externalLink(divinePrideMonsterUrl(id), 'Divine Pride')),
      ),
    ),
    h('h2', { textContent: `Drops (${drops.length})` }),
    drops.length ? cards : h('p', { class: 'muted', textContent: 'No cards.' }),
    h('h2', { textContent: `Spawns (${spawns.length} maps)` }),
    spawns.length ? maps : h('p', { class: 'muted', textContent: 'No known spawns.' }),
  );
}
