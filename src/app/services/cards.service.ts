import { card_data } from '@/pages/data/card_data';
import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { LocalStorageService } from './local-storage.service';
import { SettingsService } from './settings.service';
import { UtilService } from './util.service';

@Injectable({
  providedIn: 'root',
})
export class CardsService {
  storage = inject(LocalStorageService);
  // util = inject(UtilService);
  setting = inject(SettingsService);

  album: { [key: string]: string[] } = {
    complete: [],
    favorites: [],
    random: [],
  };

  // -------------------------------
  // Favorites Album Subscription
  // -------------------------------
  albumFavoritesSub = new BehaviorSubject<string[]>(this.loadAlbumFavorites());
  albumFavorites$ = this.albumFavoritesSub.asObservable();

  showingCardsFavoritesSub = new BehaviorSubject<string[]>(
    this.loadShowingCards(),
  );
  showingCards$ = this.showingCardsFavoritesSub.asObservable();

  // -------------------------------
  // Constructor
  // -------------------------------
  constructor() {
    const complete = Object.values(card_data)
      .map((e) => e.id)
      .filter((e) => card_data[e].name !== null);
    // const random = this.util.getRandomItems(
    //   complete,
    //   this.setting.cardArray['randomCards'],
    // );

    this.album['complete'] = complete;
    // this.album['random'] = random;

    // -------------------------------
    // Favorites Album Init

    this.albumFavorites$.subscribe((album) => {
      this.album['favorites'] = album;
      localStorage.setItem('favorites_album', JSON.stringify(album));
    });

    this.showingCards$.subscribe((showingCards) => {
      localStorage.setItem(
        'favorites_showing_cards',
        JSON.stringify(showingCards),
      );
    });
  }

  // -------------------------------
  // Gets
  // -------------------------------
  getImagePath(): string {
    const base_path: string = '../../assets/card';
    const scale: string = this.setting.upscale['scale'];
    const model: string = this.setting.upscale['model'];

    if (scale == 'original') return `${base_path}/original`;

    const full_path: string = `${base_path}/${scale}/${model}`;

    return full_path;
  }

  getImageUrl(id: string): string {
    const path = this.getImagePath();
    const ext = this.setting.upscale['scale'] === 'original' ? 'bmp' : 'jpg';

    return `${path}/${id}.${ext}`;
  }

  // -------------------------------
  // Favorites Album
  // -------------------------------

  loadAlbumFavorites(): string[] {
    return JSON.parse(localStorage.getItem('favorites_album')) || [];
  }

  loadShowingCards(): string[] {
    const storedShowingCards = localStorage.getItem('favorites_showing_cards');
    return storedShowingCards
      ? JSON.parse(storedShowingCards)
      : this.loadAlbumFavorites();
  }

  addToAlbumFavorites(cardId: string) {
    const album = [...this.albumFavoritesSub.value, cardId];
    this.albumFavoritesSub.next(album);

    this.updateShowingCardsFavorites(album);
  }

  removeFromAlbumFavorites(cardId: string) {
    const album = this.albumFavoritesSub.value.filter((id) => id !== cardId);
    this.albumFavoritesSub.next(album);
  }

  updateShowingCardsFavorites(album: string[]) {
    const showingCards = album;

    this.showingCardsFavoritesSub.next(showingCards);
  }

  toggleFavorite(id: string) {
    const index = this.albumFavoritesSub.value.indexOf(id);

    if (index === -1) {
      this.addToAlbumFavorites(id);
    } else {
      this.removeFromAlbumFavorites(id);
    }
  }

  isfavorite(id: string) {
    return this.albumFavoritesSub.value.includes(id);
  }
}
