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
  'section.view': 'View',
  'section.search': 'Search',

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

  'settings.link': 'Settings',
  'slider.cardSize': 'Card size',
  'settings.title': 'Settings',
  'settings.reset': 'Reset to default',
  'stepper.decrease': 'Previous',
  'stepper.increase': 'Next',
  'settings.group.appearance': 'Appearance',
  'settings.group.album': 'Album',
  'settings.group.detail': 'Card detail',
  'settings.previewTitle': 'Live preview',
  'settings.previewEmpty': 'Change or hover a setting to preview it here.',
  'settings.previewHover': 'Hover preview',
  'settings.current': 'Current value: {value}',
  'setting.theme.hint': 'Colors of the whole app. Auto follows your system.',
  'setting.language.hint':
    'Names and effects fall back to English where a card is not translated yet.',
  'setting.albumCardSize.label': 'Card size in the Album',
  'setting.albumCardSize.hint': 'Auto uses small cards, and extra small on phones.',
  'setting.filters.label': 'Filters panel',
  'setting.filters.hint': 'Auto opens it on wide screens and collapses it on phones.',
  'setting.detailCardSize.label': 'Card size on the detail page',
  'setting.detailCardSize.hint': 'Auto uses large cards, and medium on phones.',
  'setting.detailUpscaled.label': 'Upscaled Art on the detail page',
  'setting.detailUpscaled.hint':
    'Sharper Art on the detail page. Falls back to the normal Art when a card has no upscaled version. Only makes a difference at medium card size or larger.',
  'setting.albumUpscaled.label': 'Upscaled Art in the Album',
  'setting.albumUpscaled.hint':
    'Use the sharper, larger Art for every card in the grid. Only makes a difference at medium card size or larger.',
  'setting.albumUpscaled.warning':
    'Upscaled images are several times larger. With the whole Album on screen this uses a lot more data and memory, and scrolling can get slow, especially on phones.',
  'setting.detailTilt.label': '3D tilt on the detail page',
  'setting.detailTilt.hint':
    'The card leans toward your mouse. Turn it off to keep the card still.',
  'setting.detailGlow.label': 'Glow follows the mouse',
  'setting.detailGlow.hint': 'With 3D tilt off, a glow trails the mouse a little behind it.',
  'option.auto': 'Auto',
  'option.xs': 'Extra small',
  'option.sm': 'Small',
  'option.md': 'Medium',
  'option.lg': 'Large',
  'option.open': 'Always open',
  'option.closed': 'Collapsed',
  'option.on': 'Shown',
  'option.off': 'Hidden',
  'option.toggle.on': 'On',
  'option.toggle.off': 'Off',
  'settings.group.card': 'Card layers',
  'setting.cardFrame.label': 'Frame and name',
  'setting.cardFrame.hint': 'The class border, background and name. Hidden shows the Art alone.',
  'setting.cardSocket.label': 'Socket Position',
  'setting.cardSocket.hint': 'The badge with the equipment slot.',
  'setting.cardEffect.label': 'Description',
  'setting.cardEffect.hint': 'The effect text on the card (only shown on medium and large cards).',
  'preview.cardFrame': 'Cards with or without the frame and name',
  'preview.cardSocket': 'Cards with or without the Socket Position badge',
  'preview.cardEffect': 'Cards with or without the description',
  'preview.theme': 'The Album in the {theme} theme',
  'preview.language': 'Interface text in {language}',
  'preview.albumCardSize': 'Cards in the Album grid',
  'preview.filters': 'The filters panel when the Album opens',
  'preview.detailCardSize': 'The card detail page',
  'page.back': '← Back to the album',
  'page.previous': '← Previous',
  'page.next': 'Next →',
  'page.stepLabel': 'Browse cards',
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
  'section.view': 'Visualização',
  'section.search': 'Busca',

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

  'settings.link': 'Configurações',
  'slider.cardSize': 'Tamanho das cartas',
  'settings.title': 'Configurações',
  'settings.reset': 'Restaurar o padrão',
  'stepper.decrease': 'Anterior',
  'stepper.increase': 'Próximo',
  'settings.group.appearance': 'Aparência',
  'settings.group.album': 'Álbum',
  'settings.group.detail': 'Detalhe da carta',
  'settings.previewTitle': 'Pré-visualização',
  'settings.previewEmpty': 'Altere ou passe o mouse sobre uma configuração para ver aqui.',
  'settings.previewHover': 'Pré-visualização ao passar o mouse',
  'settings.current': 'Valor atual: {value}',
  'setting.theme.hint': 'Cores do app inteiro. Automático segue o seu sistema.',
  'setting.language.hint':
    'Nomes e efeitos usam o inglês quando uma carta ainda não foi traduzida.',
  'setting.albumCardSize.label': 'Tamanho das cartas no Álbum',
  'setting.albumCardSize.hint': 'Automático usa cartas pequenas, e extra pequenas no celular.',
  'setting.filters.label': 'Painel de filtros',
  'setting.filters.hint': 'Automático abre em telas largas e recolhe no celular.',
  'setting.detailCardSize.label': 'Tamanho da carta na página de detalhe',
  'setting.detailCardSize.hint': 'Automático usa cartas grandes, e médias no celular.',
  'setting.detailUpscaled.label': 'Arte ampliada na página de detalhe',
  'setting.detailUpscaled.hint':
    'Arte mais nítida na página de detalhe. Usa a arte normal quando a carta não tem versão ampliada. Só faz diferença em cartas de tamanho médio ou maior.',
  'setting.albumUpscaled.label': 'Arte ampliada no Álbum',
  'setting.albumUpscaled.hint':
    'Usa a arte maior e mais nítida em todas as cartas da grade. Só faz diferença em cartas de tamanho médio ou maior.',
  'setting.albumUpscaled.warning':
    'As imagens ampliadas são várias vezes maiores. Com o Álbum inteiro na tela isso gasta bem mais dados e memória, e a rolagem pode ficar lenta, principalmente no celular.',
  'setting.detailTilt.label': 'Inclinação 3D na página de detalhe',
  'setting.detailTilt.hint':
    'A carta se inclina na direção do mouse. Desligue para manter a carta parada.',
  'setting.detailGlow.label': 'Brilho segue o mouse',
  'setting.detailGlow.hint':
    'Com a inclinação 3D desligada, um brilho acompanha o mouse um pouco atrás.',
  'option.auto': 'Automático',
  'option.xs': 'Extra pequeno',
  'option.sm': 'Pequeno',
  'option.md': 'Médio',
  'option.lg': 'Grande',
  'option.open': 'Sempre aberto',
  'option.closed': 'Recolhido',
  'option.on': 'Visível',
  'option.off': 'Oculto',
  'option.toggle.on': 'Ligado',
  'option.toggle.off': 'Desligado',
  'settings.group.card': 'Camadas da carta',
  'setting.cardFrame.label': 'Moldura e nome',
  'setting.cardFrame.hint': 'A borda, o fundo e o nome da classe. Oculto mostra só a arte.',
  'setting.cardSocket.label': 'Posição do soquete',
  'setting.cardSocket.hint': 'O selo com o slot do equipamento.',
  'setting.cardEffect.label': 'Descrição',
  'setting.cardEffect.hint': 'O texto do efeito na carta (só em cartas médias e grandes).',
  'preview.cardFrame': 'Cartas com ou sem moldura e nome',
  'preview.cardSocket': 'Cartas com ou sem o selo de soquete',
  'preview.cardEffect': 'Cartas com ou sem a descrição',
  'preview.theme': 'O Álbum no tema {theme}',
  'preview.language': 'Texto da interface em {language}',
  'preview.albumCardSize': 'Cartas na grade do Álbum',
  'preview.filters': 'O painel de filtros ao abrir o Álbum',
  'preview.detailCardSize': 'A página de detalhe da carta',
  'page.back': '← Voltar ao álbum',
  'page.previous': '← Anterior',
  'page.next': 'Próxima →',
  'page.stepLabel': 'Navegar pelas cartas',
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
