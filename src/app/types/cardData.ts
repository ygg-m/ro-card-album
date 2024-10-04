export interface CardDataItem {
  id: string;
  aegisName: string;
  name: string;
  resName: string;
  description: string;
  compositionPos?: string | null;
  dateAdded?: string | null;
  dropFrom?: string[];
  cardPrefix?: string;
  cardSuffix?: string;
  dropsFromItem: dropFrom[];
  type?: string;
  elementColor?: string;
  monsterElements: string[];
  monsterElementLevels: string[];
}

type dropFrom = {
  sourceId: number;
  sourceName: string;
  chance: number;
};

export type CardData = {
  [id: string]: CardDataItem;
};
