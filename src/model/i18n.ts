/** Locales the app can show (GLOSSARY.md: Locale). English is the base. */
export const LOCALES = ['en', 'pt-BR'] as const;
export type LocaleId = (typeof LOCALES)[number];
export const BASE_LOCALE: LocaleId = 'en';

/** Each Locale names itself, so the switcher reads the same in every language. */
export const LOCALE_NAMES: Record<LocaleId, string> = {
  en: 'English',
  'pt-BR': 'Português (Brasil)',
};

function asLocale(value: string | null | undefined): LocaleId | undefined {
  if (!value) return undefined;
  return LOCALES.find((l) => l.toLowerCase() === value.toLowerCase());
}

/** `?lang=` wins, then the remembered choice, then the browser's languages, then English. */
export function resolveLocale(
  param: string | null,
  stored: string | null,
  browserLanguages: readonly string[],
): LocaleId {
  const explicit = asLocale(param) ?? asLocale(stored);
  if (explicit) return explicit;
  for (const language of browserLanguages) {
    const exact = asLocale(language);
    if (exact) return exact;
    if (language.toLowerCase().startsWith('pt')) return 'pt-BR';
  }
  return BASE_LOCALE;
}

export function format(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => String(vars[name] ?? match));
}

/** UI strings. Every Locale must have exactly the keys of English (checked by a test). */
const en = {
  'app.title': 'RO Card Album',
  'lang.label': 'Language',
  'theme.label': 'Theme',
  'theme.auto': 'Auto',
  'theme.light': 'Light',
  'theme.dark': 'Dark',
  'skip.toCards': 'Skip to the cards',
  'filters.toggle': 'Filters',

  'search.placeholder': 'Search name or effect  (press / to focus)',
  'search.label': 'Search cards',
  'sort.label': 'Sort by',
  'sort.id': 'Id',
  'sort.name': 'Name',
  'sort.date': 'Newest first',
  'sort.class': 'Card Class',
  'suffix.label': 'Suffix',
  'monster.picker': 'Source Monster',
  'monster.fallback': 'Monster',

  'group.class': 'Card Class',
  'group.socket': 'Socket Position',
  'group.element': 'Monster element',
  'group.source': 'Source',
  'group.effect': 'Effect',

  'class.normal': 'Normal',
  'class.mvp': 'MVP',
  'class.boss': 'Boss',
  'class.sealed': 'Sealed',
  'class.essence': 'Essence',
  'class.book': 'Book',
  'class.event': 'Event',
  'class.collab': 'Collab',
  'class.old': 'Old',
  'class.enhanced': 'Enhanced',
  'class.morocc': 'Morocc',

  'socket.weapon': 'Weapon',
  'socket.armor': 'Armor',
  'socket.shield': 'Shield',
  'socket.headgear': 'Headgear',
  'socket.garment': 'Garment',
  'socket.footgear': 'Footgear',
  'socket.accessory': 'Accessory',
  'socket.all': 'Any equipment',
  'socket.unknown': 'Unknown',

  'element.Neutral': 'Neutral',
  'element.Water': 'Water',
  'element.Earth': 'Earth',
  'element.Fire': 'Fire',
  'element.Wind': 'Wind',
  'element.Poison': 'Poison',
  'element.Holy': 'Holy',
  'element.Dark': 'Dark',
  'element.Ghost': 'Ghost',
  'element.Undead': 'Undead',

  'source.monster': 'Dropped by a monster',
  'source.item': 'Found in a Card Album',

  'keyword.atk': 'ATK',
  'keyword.matk': 'MATK',
  'keyword.crit': 'Crit',
  'keyword.hit': 'Hit',
  'keyword.flee': 'Flee',
  'keyword.maxhp': 'MaxHP',
  'keyword.maxsp': 'MaxSP',
  'keyword.aspd': 'ASPD',
  'keyword.def': 'DEF',
  'keyword.mdef': 'MDEF',
  'keyword.cast': 'Cast time',
  'keyword.heal': 'Heal',

  'album.count': '{shown} of {total} cards',
  'album.clear': 'Clear filters',
  'album.empty': 'No cards match these filters.',
  'album.cellLabel': 'Card {id}',

  'page.back': '← Back to the album',
  'page.notFoundCard': 'Card not found.',
  'page.notFoundMonster': 'Monster not found.',

  'prop.class': 'Card Class',
  'prop.socket': 'Socket Position',
  'prop.suffix': 'Suffix',
  'prop.added': 'Added',
  'prop.id': 'Id',
  'prop.level': 'Level',
  'prop.element': 'Element',

  'card.unknown': 'Unknown card',
  'card.badge.book': 'book',
  'card.badge.old': 'old',
  'card.droppedBy': 'Dropped by ({count})',
  'card.noMonsters': 'No known monsters.',
  'card.foundIn': 'Found in ({count})',
  'card.noAlbums': 'No Card Albums.',
  'card.weight': 'weight {count}',
  'card.item': 'Item {id}',

  'monster.drops': 'Drops ({count})',
  'monster.noCards': 'No cards.',
  'monster.spawns': 'Spawns ({count} maps)',
  'monster.noSpawns': 'No known spawns',
  'monster.respawn': 'respawn {time}',
  'monster.mvp': 'MVP',
  'link.divinePride': 'Divine Pride',
} as const;

export type UiKey = keyof typeof en;

const ptBR: Record<UiKey, string> = {
  'app.title': 'Álbum de Cartas RO',
  'lang.label': 'Idioma',
  'theme.label': 'Tema',
  'theme.auto': 'Automático',
  'theme.light': 'Claro',
  'theme.dark': 'Escuro',
  'skip.toCards': 'Pular para as cartas',
  'filters.toggle': 'Filtros',

  'search.placeholder': 'Buscar nome ou efeito  (pressione / para focar)',
  'search.label': 'Buscar cartas',
  'sort.label': 'Ordenar por',
  'sort.id': 'Id',
  'sort.name': 'Nome',
  'sort.date': 'Mais recentes',
  'sort.class': 'Classe da Carta',
  'suffix.label': 'Sufixo',
  'monster.picker': 'Monstro de origem',
  'monster.fallback': 'Monstro',

  'group.class': 'Classe da Carta',
  'group.socket': 'Posição de encaixe',
  'group.element': 'Elemento do monstro',
  'group.source': 'Origem',
  'group.effect': 'Efeito',

  'class.normal': 'Normal',
  'class.mvp': 'MVP',
  'class.boss': 'Chefe',
  'class.sealed': 'Selada',
  'class.essence': 'Essência',
  'class.book': 'Livro',
  'class.event': 'Evento',
  'class.collab': 'Colaboração',
  'class.old': 'Antiga',
  'class.enhanced': 'Aprimorada',
  'class.morocc': 'Morroc',

  'socket.weapon': 'Arma',
  'socket.armor': 'Armadura',
  'socket.shield': 'Escudo',
  'socket.headgear': 'Capacete',
  'socket.garment': 'Capa',
  'socket.footgear': 'Calçado',
  'socket.accessory': 'Acessório',
  'socket.all': 'Qualquer equipamento',
  'socket.unknown': 'Desconhecida',

  'element.Neutral': 'Neutro',
  'element.Water': 'Água',
  'element.Earth': 'Terra',
  'element.Fire': 'Fogo',
  'element.Wind': 'Vento',
  'element.Poison': 'Veneno',
  'element.Holy': 'Sagrado',
  'element.Dark': 'Sombrio',
  'element.Ghost': 'Fantasma',
  'element.Undead': 'Maldito',

  'source.monster': 'Dropada por um monstro',
  'source.item': 'Encontrada em um Álbum de Cartas',

  'keyword.atk': 'ATQ',
  'keyword.matk': 'ATQM',
  'keyword.crit': 'Crítico',
  'keyword.hit': 'Precisão',
  'keyword.flee': 'Esquiva',
  'keyword.maxhp': 'HP Máx.',
  'keyword.maxsp': 'SP Máx.',
  'keyword.aspd': 'ASPD',
  'keyword.def': 'DEF',
  'keyword.mdef': 'DEFM',
  'keyword.cast': 'Tempo de conjuração',
  'keyword.heal': 'Cura',

  'album.count': '{shown} de {total} cartas',
  'album.clear': 'Limpar filtros',
  'album.empty': 'Nenhuma carta corresponde a estes filtros.',
  'album.cellLabel': 'Carta {id}',

  'page.back': '← Voltar ao álbum',
  'page.notFoundCard': 'Carta não encontrada.',
  'page.notFoundMonster': 'Monstro não encontrado.',

  'prop.class': 'Classe da Carta',
  'prop.socket': 'Posição de encaixe',
  'prop.suffix': 'Sufixo',
  'prop.added': 'Adicionada em',
  'prop.id': 'Id',
  'prop.level': 'Nível',
  'prop.element': 'Elemento',

  'card.unknown': 'Carta desconhecida',
  'card.badge.book': 'livro',
  'card.badge.old': 'antiga',
  'card.droppedBy': 'Dropada por ({count})',
  'card.noMonsters': 'Nenhum monstro conhecido.',
  'card.foundIn': 'Encontrada em ({count})',
  'card.noAlbums': 'Nenhum Álbum de Cartas.',
  'card.weight': 'peso {count}',
  'card.item': 'Item {id}',

  'monster.drops': 'Drops ({count})',
  'monster.noCards': 'Nenhuma carta.',
  'monster.spawns': 'Aparições ({count} mapas)',
  'monster.noSpawns': 'Nenhuma aparição conhecida',
  'monster.respawn': 'renasce em {time}',
  'monster.mvp': 'MVP',
  'link.divinePride': 'Divine Pride',
};

export const UI_STRINGS: Record<LocaleId, Record<UiKey, string>> = { en, 'pt-BR': ptBR };

/** Translate a key; falls back to English, then to the key itself. */
export function translate(
  locale: LocaleId,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const table = UI_STRINGS[locale] as Record<string, string>;
  const base = UI_STRINGS[BASE_LOCALE] as Record<string, string>;
  return format(table[key] ?? base[key] ?? key, vars);
}
