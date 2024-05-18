import { card_data } from '@/data/card_data';
import { imageFiles } from '@/data/image_files';
import { monster_data } from '@/data/monster_data';
import { CardDataItem } from '@/types/cardData';
import { inject, Injectable } from '@angular/core';
import { CardsService } from './cards.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  cards = inject(CardsService);
  imageFiles = imageFiles;

  constructor() {}

  search(query: string, includeDescription: boolean): CardDataItem[] {
    const lowerQuery = query.toLowerCase();
    const result: CardDataItem[] = [];

    for (const cardId in card_data) {
      const card = card_data[cardId];

      if (
        cardId.includes(lowerQuery) ||
        card.aegisName?.toLowerCase().includes(lowerQuery) ||
        card.name?.toLowerCase().includes(lowerQuery) ||
        card.unidName?.toLowerCase().includes(lowerQuery) ||
        card.resName?.toLowerCase().includes(lowerQuery) ||
        card.unidResName?.toLowerCase().includes(lowerQuery) ||
        card.compositionPos?.toLowerCase().includes(lowerQuery) ||
        card.dateAdded?.toLowerCase().includes(lowerQuery) ||
        card.dropFrom?.some((id) =>
          monster_data[id]?.name?.toLowerCase().includes(lowerQuery)
        ) ||
        card.prefix?.toLowerCase().includes(lowerQuery) ||
        (includeDescription &&
          (card.description?.toLowerCase().includes(lowerQuery) ||
            card.unidDescription?.toLowerCase().includes(lowerQuery)))
      ) {
        result.push(card);
      }
    }

    if (lowerQuery === 'mvp') {
      for (const cardId in this.cards) {
        const card = this.cards[cardId];
        if (card.dropFrom.some((id) => monster_data[id]?.mvp === 1)) {
          result.push(card);
        }
      }
    }

    return result;
  }
}
