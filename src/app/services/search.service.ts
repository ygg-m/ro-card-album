import { card_data } from '@/data/card_data';
import { imageFiles } from '@/data/image_files';
import { monster_data } from '@/data/monster_data';
import { CardDataItem } from '@/types/cardData';
import { inject, Injectable } from '@angular/core';
import { CardsService } from './cards.service';
import { SettingsService } from './settings.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  cards = inject(CardsService);
  setting = inject(SettingsService);
  imageFiles = imageFiles;

  constructor() {}

  search(query: string, album: string[]): string[] {
    const lowerQuery = query.toLowerCase();
    const result: string[] = [];

    for (let i = 0; i < album.length; i++) {
      const card_id = album[i];
      const card = card_data[card_id];

      if (
        card_id.includes(lowerQuery) ||
        card.aegisName?.toLowerCase().includes(lowerQuery) ||
        card.name?.toLowerCase().includes(lowerQuery) ||
        card.unidName?.toLowerCase().includes(lowerQuery) ||
        card.resName?.toLowerCase().includes(lowerQuery) ||
        card.unidResName?.toLowerCase().includes(lowerQuery) ||
        card.compositionPos?.toLowerCase().includes(lowerQuery) ||
        card.dateAdded?.toLowerCase().includes(lowerQuery) ||
        card.prefix?.toLowerCase().includes(lowerQuery) ||
        (this.setting.search_include_description &&
          (card.description?.toLowerCase().includes(lowerQuery) ||
            card.unidDescription?.toLowerCase().includes(lowerQuery)))
      ) {
        result.push(card.id);
      }
    }

    if (lowerQuery === 'mvp') {
      for (let i = 0; i < album.length; i++) {
        const card_id = album[i];
        const card = card_data[card_id];

        if (card.dropFrom?.some((id) => monster_data[id]?.mvp === 1)) {
          result.push(card.id);
        }
      }
    }

    return result;
  }
}
