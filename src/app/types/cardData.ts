export interface DropFromItem {
  sourceId: string;
  sourceName: string;
  summonType: string;
  internalType: string;
  chance: number;
}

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
  dropsFromItem: DropFromItem[];
  type?: string;
  elementColor?: string;
  htmlDescription: string;
  parsedDescription: string;
  [key: string]: any;
}

export type CardData = Record<string, CardDataItem>;
