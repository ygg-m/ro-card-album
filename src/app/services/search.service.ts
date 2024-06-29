import { card_data } from '@/pages/data/card_data';
import { imageFiles } from '@/pages/data/image_files';
import { monster_data } from '@/pages/data/monster_data';
import { inject, Injectable } from '@angular/core';
import { CardsService } from './cards.service';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  cards = inject(CardsService);
  storage = inject(LocalStorageService);
  imageFiles = imageFiles;

  include: { [key: string]: boolean } = {
    name: true,
    idName: true,
    idNumber: true,
    description: true,
    composition: true,
    type: true,
    prefix: true,
    suffix: true,
    dateAdded: true,
    itemSpawn: true,
    whoDrops: true,
    all: true,
  };

  toggle(option: string) {
    if (option === 'all') {
      const toggleValue = !this.include[option];
      for (const key in this.include) {
        if (Object.prototype.hasOwnProperty.call(this.include, key)) {
          this.include[key] = toggleValue;
        }
      }
    } else {
      this.include[option] = !this.include[option];
    }

    this.saveIncludeState();
  }

  private saveIncludeState() {
    localStorage.setItem('include', JSON.stringify(this.include));
  }

  constructor() {
    const storedInclude = localStorage.getItem('include');
    if (storedInclude) {
      this.include = JSON.parse(storedInclude);
    }
  }

  search(query: string, album: string[]): string[] {
    if (query.length < 1) return album;

    const lowerQuery = query.toLowerCase();
    const result: string[] = [];

    for (let i = 0; i < album.length; i++) {
      const card_id = album[i];
      const card = card_data[card_id];

      const check: { [key: string]: boolean } = {
        name: card.name?.toLowerCase().includes(lowerQuery),
        idName: card.resName?.toLowerCase().includes(lowerQuery),
        idNumber: card.id?.toLowerCase().includes(lowerQuery),
        description: card.description?.toLowerCase().includes(lowerQuery),
        composition: card.compositionPos?.toLowerCase().includes(lowerQuery),
        type: card.type?.toLowerCase().includes(lowerQuery),
        prefix: card.cardPrefix?.toLowerCase().includes(lowerQuery),
        suffix: card.cardSuffix?.toLowerCase().includes(lowerQuery),
        dateAdded: card.dateAdded?.toLowerCase().includes(lowerQuery),
        itemSpawn: card.dropsFromItem?.some((e) =>
          e.sourceName?.toLowerCase().includes(lowerQuery),
        ),
        whoDrops: card.dropFrom?.some((e) =>
          monster_data[e]?.name?.toLowerCase().includes(lowerQuery),
        ),
      };

      if (
        (this.include['name'] && check['name']) ||
        (this.include['idName'] && check['idName']) ||
        (this.include['idNumber'] && check['idNumber']) ||
        (this.include['description'] && check['description']) ||
        (this.include['composition'] && check['composition']) ||
        (this.include['type'] && check['type']) ||
        (this.include['prefix'] && check['prefix']) ||
        (this.include['suffix'] && check['suffix']) ||
        (this.include['dateAdded'] && check['dateAdded']) ||
        (this.include['itemSpawn'] && check['itemSpawn']) ||
        (this.include['whoDrops'] && check['whoDrops'])
      ) {
        result.push(card.id);
      }
    }

    return result;
  }
}
