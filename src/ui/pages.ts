import { cardSources, formatDropRate, formatDuration, groupSpawns } from '../model/detail';
import { neighbors } from '../model/card-list';
import { resolveDetailCardSize } from '../model/config';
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
import { getActiveCardList } from './card-list';
import { getConfig, onConfigChange } from './config';
import type { Config } from '../model/config';
import { effectNodes, h, loadImage } from './dom';
import { t } from './locale';
import { isNarrow } from './viewport';
import './ro-card';

const back = () =>
  h('a', { class: 'back', href: routeHref({ page: 'album' }), textContent: t('page.back') });

/** Previous / next links along the active Card List; a side with no target is not rendered. */
function cardStepper(id: number): HTMLElement | undefined {
  const { previous, next } = neighbors(getActiveCardList(), id);
  if (previous === undefined && next === undefined) return undefined;
  const step = (target: number | undefined, className: string, label: string) =>
    target === undefined
      ? []
      : [
          h('a', {
            class: `step ${className}`,
            href: routeHref({ page: 'card', id: target }),
            rel: className === 'prev' ? 'prev' : 'next',
            textContent: label,
          }),
        ];
  return h(
    'nav',
    { class: 'stepper', ariaLabel: t('page.stepLabel') },
    ...step(previous, 'prev', t('page.previous')),
    ...step(next, 'next', t('page.next')),
  );
}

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

function notFound(messageKey: string): HTMLElement {
  return h(
    'section',
    { class: 'page' },
    back(),
    h('p', { class: 'empty', textContent: t(messageKey) }),
  );
}

/** Mini card link used on the monster page. */
function cardLink(id: number, rate?: number): HTMLElement {
  const link = h('a', { class: 'mini', href: routeHref({ page: 'card', id }) });
  const card = document.createElement('ro-card');
  card.setAttribute('card-id', String(id));
  card.setAttribute('size', isNarrow() ? 'xs' : 'sm');
  link.append(card);
  if (rate !== undefined)
    link.append(h('span', { class: 'rate', textContent: formatDropRate(rate) }));
  return link;
}

export function renderCardPage(id: number): HTMLElement {
  const card = getCard(id);
  const text = getCardText(id);
  if (!card || !text) return notFound('page.notFoundCard');

  const { droppedBy, foundIn } = cardSources(card, getMonstersById());

  const big = document.createElement('ro-card');
  big.setAttribute('card-id', String(id));
  // The Config can change while this page is open; keep the card in step with it.
  const applyConfig = (config: Config): void => {
    big.toggleAttribute('tilt', config.detailTilt === 'on');
    big.toggleAttribute('glow', config.detailTilt !== 'on' && config.detailGlow === 'on');
    big.toggleAttribute('upscaled', config.detailUpscaled === 'on');
    big.setAttribute('size', resolveDetailCardSize(config.detailCardSize, isNarrow()));
  };
  applyConfig(getConfig());
  const stopListening = onConfigChange((config) => {
    if (!big.isConnected) {
      stopListening();
      return;
    }
    applyConfig(config);
    // Frame, socket and effect layers are read when the card draws; draw again.
    big.refresh();
  });

  const properties = h('dl', { class: 'props' });
  properties.append(
    ...property(t('prop.class'), t(`class.${card.class}`)),
    ...property(t('prop.socket'), t(`socket.${card.socketPosition}`)),
    ...(card.suffix ? property(t('prop.suffix'), card.suffix) : []),
    ...(card.dateAdded ? property(t('prop.added'), card.dateAdded) : []),
    ...property(t('prop.id'), String(card.id)),
  );

  const effect = h('p', { class: 'effect-text' }, ...effectNodes(text.description));

  const dropped = h(
    'section',
    {},
    h('h2', { textContent: t('card.droppedBy', { count: droppedBy.length }) }),
  );
  if (droppedBy.length === 0)
    dropped.append(h('p', { class: 'muted', textContent: t('card.noMonsters') }));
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
          ...(monster.mvp ? [h('span', { class: 'tag', textContent: t('monster.mvp') })] : []),
          h('div', {
            class: 'muted',
            textContent: [
              monster.element
                ? `${t(`element.${monster.element.name}`)} ${monster.element.level}`
                : '',
              maps.length
                ? maps.map((m) => `${getMapName(m.mapId) ?? m.mapId} ×${m.amount}`).join(', ')
                : t('monster.noSpawns'),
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

  const found = h(
    'section',
    {},
    h('h2', { textContent: t('card.foundIn', { count: foundIn.length }) }),
  );
  if (foundIn.length === 0)
    found.append(h('p', { class: 'muted', textContent: t('card.noAlbums') }));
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
          externalLink(
            divinePrideItemUrl(albumId),
            getAlbumName(albumId) ?? t('card.item', { id: albumId }),
          ),
        ),
        h('span', { class: 'muted', textContent: t('card.weight', { count: chance }) }),
      ),
    );
  }
  found.append(foundList);

  return h(
    'section',
    { class: 'page' },
    h('div', { class: 'page-nav' }, back(), ...[cardStepper(id)].flatMap((s) => (s ? [s] : []))),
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
        h('p', {}, externalLink(divinePrideItemUrl(id), t('link.divinePride'))),
        dropped,
        found,
      ),
    ),
  );
}

export function renderMonsterPage(id: number): HTMLElement {
  const monster = getMonster(id);
  if (!monster) return notFound('page.notFoundMonster');

  const name = getMonsterName(id) ?? monster.dbname;
  const properties = h('dl', { class: 'props' });
  properties.append(
    ...(monster.level !== undefined ? property(t('prop.level'), String(monster.level)) : []),
    ...(monster.element
      ? property(
          t('prop.element'),
          `${t(`element.${monster.element.name}`)} ${monster.element.level}`,
        )
      : []),
    ...property(t('prop.id'), String(id)),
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
            (spawn.respawnMs === undefined
              ? ''
              : ` · ${t('monster.respawn', { time: formatDuration(spawn.respawnMs) })}`),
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
          ...(monster.mvp ? [h('span', { class: 'tag', textContent: t('monster.mvp') })] : []),
        ),
        properties,
        h('p', {}, externalLink(divinePrideMonsterUrl(id), t('link.divinePride'))),
      ),
    ),
    h('h2', { textContent: t('monster.drops', { count: drops.length }) }),
    drops.length ? cards : h('p', { class: 'muted', textContent: t('monster.noCards') }),
    h('h2', { textContent: t('monster.spawns', { count: spawns.length }) }),
    spawns.length ? maps : h('p', { class: 'muted', textContent: t('monster.noSpawns') }),
  );
}
