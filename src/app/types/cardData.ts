export interface CardDataItem {
  id: string;
  aegisName: string;
  name: string;
  unidName: string;
  resName: string;
  unidResName: string;
  description: string;
  unidDescription: string;
  compositionPos?: string | null;
  dateAdded?: string | null;
  dropFrom?: string[];
  prefix?: string;
  card_image_HD: string;
  card_image_SD: string;
}

export type CardData = {
  [id: string]: CardDataItem;
};
