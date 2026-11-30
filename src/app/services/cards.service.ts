import card_data from '@/data/card_data.json';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { distinctUntilChanged, map, shareReplay, tap } from 'rxjs/operators';
import { LocalStorageService } from './local-storage.service';
import { SettingsService } from './settings.service';
import { UtilService } from './util.service';

// Types
interface Album {
  complete: string[];
  favorites: string[];
  random: string[];
}

interface ImagePaths {
  basePath: string;
  extension: string;
}

@Injectable({
  providedIn: 'root',
})
export class CardsService {
  private storage = inject(LocalStorageService);
  private settingsService = inject(SettingsService);
  private utilService = inject(UtilService);

  // Album Subject
  private albumSubject = new BehaviorSubject<Album>({
    complete: [],
    favorites: [],
    random: [],
  });
  album$ = this.albumSubject.pipe(
    distinctUntilChanged(
      (prev, curr) => JSON.stringify(prev) === JSON.stringify(curr),
    ),
    shareReplay(1),
  );

  // Favorites Subject
  private favoritesSubject = new BehaviorSubject<string[]>(
    this.loadFromStorage('favorites_album', []),
  );
  favorites$ = this.favoritesSubject.asObservable();

  // Showing Cards Subject
  private showingCardsSubject = new BehaviorSubject<string[]>(
    this.loadFromStorage('favorites_showing_cards', []),
  );
  showingCards$ = this.showingCardsSubject.asObservable();

  constructor() {
    this.initializeAlbum();
    this.setupSubscriptions();
  }

  // Album Methods
  getAlbum(): Album {
    return this.albumSubject.value;
  }

  setAlbum(album: Partial<Album>): void {
    this.albumSubject.next({
      ...this.albumSubject.value,
      ...album,
    });
  }

  private initializeAlbum(): void {
    const completeCards = Object.values(card_data)
      .map((e) => e.id)
      .filter((e) => card_data[e].name !== null);

    this.setAlbum({
      complete: completeCards,
      favorites: [],
      random: this.getRandomItems(completeCards, 6),
    });
  }

  // Favorites Methods
  getFavorites(): string[] {
    return this.favoritesSubject.value;
  }

  setFavorites(favorites: string[]): void {
    this.favoritesSubject.next(favorites);
    this.storage.setItem('favorites_album', JSON.stringify(favorites));
    this.setAlbum({ favorites });
  }

  addToFavorites(cardId: string): void {
    const currentFavorites = this.getFavorites();
    if (!currentFavorites.includes(cardId)) {
      const updatedFavorites = [...currentFavorites, cardId];
      this.setFavorites(updatedFavorites);
      this.setShowingCards(updatedFavorites);
    }
  }

  removeFromFavorites(cardId: string): void {
    const currentFavorites = this.getFavorites();
    const updatedFavorites = currentFavorites.filter((id) => id !== cardId);
    this.setFavorites(updatedFavorites);
    this.setShowingCards(updatedFavorites);
  }

  toggleFavorite(cardId: string): void {
    const currentFavorites = this.getFavorites();
    if (currentFavorites.includes(cardId)) {
      this.removeFromFavorites(cardId);
    } else {
      this.addToFavorites(cardId);
    }
  }

  isFavorite(cardId: string): boolean {
    return this.favoritesSubject.value.includes(cardId);
  }

  // Showing Cards Methods
  getShowingCards(): string[] {
    return this.showingCardsSubject.value;
  }

  setShowingCards(cards: string[]): void {
    this.showingCardsSubject.next(cards);
    this.storage.setItem('favorites_showing_cards', JSON.stringify(cards));
  }

  // Random Cards Methods
  getRandomItems(arr: any[], count: number): any[] {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  updateRandomCards(count: number): void {
    const completeCards = this.getAlbum().complete;
    const randomCards = this.getRandomItems(completeCards, count);
    this.setAlbum({ random: randomCards });
  }

  getRandomCardId(): Observable<string> {
    return this.album$.pipe(
      map((album) => {
        const allCards = album.complete;
        return allCards[Math.floor(Math.random() * allCards.length)];
      }),
    );
  }

  // Image Methods
  getImagePath(): Observable<string> {
    return this.settingsService.upscale$.pipe(
      map((upscale) => {
        const basePath = '../../assets/card';
        return upscale.scale === 'original'
          ? `${basePath}/original`
          : `${basePath}/${upscale.scale}/${upscale.model}`;
      }),
    );
  }

  getOriginalImageUrl(id: string): Observable<string> {
    return combineLatest([
      this.getImagePath(),
      this.settingsService.upscale$,
    ]).pipe(
      map(([path, upscale]) => {
        const ext = 'bmp';
        return `../../assets/card/original/${id}.bmp`;
      }),
    );
  }

  getImageUrl(id: string): Observable<string> {
    return combineLatest([
      this.getImagePath(),
      this.settingsService.upscale$,
    ]).pipe(
      map(([path, upscale]) => {
        const ext = upscale.scale === 'original' ? 'bmp' : 'jpg';
        return `${path}/${id}.${ext}`;
      }),
    );
  }

  // Card Data Methods
  getCardData(id: string): any {
    return card_data[id];
  }

  // Sort Methods
  sortCards(cards: string[], sortOption: string): string[] {
    switch (sortOption) {
      case 'id':
        return [...cards].sort(
          (a, b) => parseInt(card_data[a].id) - parseInt(card_data[b].id),
        );
      case 'name':
        return [...cards].sort((a, b) =>
          card_data[a].name
            .toLowerCase()
            .localeCompare(card_data[b].name.toLowerCase()),
        );
      case 'dateAdded':
        return [...cards].sort(
          (a, b) =>
            new Date(card_data[a].dateAdded).getTime() -
            new Date(card_data[b].dateAdded).getTime(),
        );
      default:
        return [...cards];
    }
  }

  // Private Helper Methods
  private setupSubscriptions(): void {
    this.favorites$
      .pipe(
        tap((favorites) => {
          this.storage.setItem('favorites_album', JSON.stringify(favorites));
          this.setAlbum({ favorites });
        }),
      )
      .subscribe();

    this.showingCards$
      .pipe(
        tap((showingCards) => {
          this.storage.setItem(
            'favorites_showing_cards',
            JSON.stringify(showingCards),
          );
        }),
      )
      .subscribe();
  }

  private loadFromStorage<T>(key: string, defaultValue: T): T {
    const item = this.storage.getItem(key);
    if (!item) return defaultValue;
    try {
      return JSON.parse(item);
    } catch (e) {
      console.error(`Error parsing ${key} from localStorage:`, e);
      return defaultValue;
    }
  }
}
