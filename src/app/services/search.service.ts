import card_data from '@/data/card_data.json';
import { imageFiles } from '@/data/image_files';
import monster_data from '@/data/monster_data.json';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CardsService } from './cards.service';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  private cardsService = inject(CardsService);
  private storage = inject(LocalStorageService);

  imageFiles = imageFiles;

  private searchResultsSubject = new BehaviorSubject<string[]>([]);
  searchResults$: Observable<string[]> =
    this.searchResultsSubject.asObservable();

  private includeSubject = new BehaviorSubject<{ [key: string]: boolean }>({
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
  });

  include$: Observable<{ [key: string]: boolean }> =
    this.includeSubject.asObservable();

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
    const storedInclude = this.storage.getItem('include');
    if (storedInclude) {
      this.includeSubject.next(JSON.parse(storedInclude));
    }
  }

  toggle(option: string) {
    const currentInclude = this.includeSubject.value;
    if (option === 'all') {
      const toggleValue = !currentInclude[option];
      const updatedInclude = Object.keys(currentInclude).reduce(
        (acc, key) => {
          acc[key] = toggleValue;
          return acc;
        },
        {} as { [key: string]: boolean },
      );
      this.includeSubject.next(updatedInclude);
    } else {
      this.includeSubject.next({
        ...currentInclude,
        [option]: !currentInclude[option],
      });
    }
    this.saveIncludeState();
  }

  private saveIncludeState() {
    localStorage.setItem('include', JSON.stringify(this.includeSubject.value));
  }

  search(query: string, album: string[]): string[] {
    if (query.length < 1) return album;

    const lowerQuery = query.toLowerCase();
    const currentInclude = this.includeSubject.value;

    const results = album.filter((card_id) => {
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

      return Object.keys(check).some(
        (key) => currentInclude[key] && check[key],
      );
    });

    this.searchResultsSubject.next(results);

    return results;
  }
}
