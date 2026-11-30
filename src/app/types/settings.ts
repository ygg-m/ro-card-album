export interface Visibility {
  menu: boolean;
  settings: boolean;
  customCardDesign: boolean;
  disableFlip: boolean;
  searchBar: boolean;
  searchParameters: boolean;
  sort: boolean;
  uiBackgroundOpacity: number;
  cardsPerPage: number;
}

export interface Albums {
  complete: Album;
  your: Album;
}

interface Album {
  searchQuery: string;
  searchInclude: string[];
  cardListSort: string;
  cardListSortDirection: string;
  albumCards: string[];
  currentPage: 1;
}

export interface searchInclude {
  id: string;
  label: string;
}

export interface Style {
  theme: string;
  uiBackgroundOpacity: number;
}

export interface CardFull {
  album: string;
  id: number;
}

export interface CardArray {
  randomCards: number;
  itemsPerPage: number;
  currentPage: number;
}

export interface Upscale {
  model: string;
  scale: string;
}

export interface Sort {
  complete: string;
  favorites: string;
}
