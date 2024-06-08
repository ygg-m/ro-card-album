import { card_data } from '@/data/card_data';
import { inject, Injectable, signal } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { LocalStorageService } from './local-storage.service';
import { SettingsService } from './settings.service';
import { UtilService } from './util.service';

@Injectable({
  providedIn: 'root',
})
export class CardsService {
  storage = inject(LocalStorageService);

  util = inject(UtilService);
  setting = inject(SettingsService);

  // ID Lists
  album_complete: string[] = Object.values(card_data)
    .map((e) => e.id)
    .filter((e) => card_data[e].name !== null);

  album_random: string[] = this.util.getRandomItems(
    this.album_complete,
    this.setting.num_of_random_cards,
  );

  albumSubject = new BehaviorSubject<string[]>(this.loadAlbum());
  album$ = this.albumSubject.asObservable();

  showingCardsSubject = new BehaviorSubject<string[]>(this.loadShowingCards());
  showingCards$ = this.showingCardsSubject.asObservable();

  constructor() {
    this.album$.subscribe((album) => {
      localStorage.setItem('favorites_album', JSON.stringify(album));
    });

    this.showingCards$.subscribe((showingCards) => {
      localStorage.setItem(
        'favorites_showing_cards',
        JSON.stringify(showingCards),
      );
    });
  }

  // Gets
  getImagePath(): string {
    const base_path: string = '../../assets';
    const scale: string = this.setting.scale;
    const model: string = this.setting.upscale_model;
    if (this.setting.scale == 'original_scale')
      return `${base_path}/card_original`;

    const full_path: string = `${base_path}/${scale}/${model}`;

    return full_path;
  }

  getImageUrl(id: string): string {
    const path = this.getImagePath();
    const ext = this.setting.scale === 'original_scale' ? 'bmp' : 'jpg';

    return `${path}/${id}.${ext}`;
  }

  loadAlbum(): string[] {
    return JSON.parse(localStorage.getItem('favorites_album')) || [];
  }

  loadShowingCards(): string[] {
    const storedShowingCards = localStorage.getItem('favorites_showing_cards');
    return storedShowingCards
      ? JSON.parse(storedShowingCards)
      : this.loadAlbum();
  }

  addToAlbum(cardId: string) {
    const album = [...this.albumSubject.value, cardId];
    this.albumSubject.next(album);

    this.updateShowingCards(album);
  }

  removeFromAlbum(cardId: string) {
    const album = this.albumSubject.value.filter((id) => id !== cardId);
    this.albumSubject.next(album);
  }

  updateShowingCards(album: string[]) {
    const showingCards = album;

    this.showingCardsSubject.next(showingCards);
  }

  toggleFavorite(id: string) {
    const index = this.albumSubject.value.indexOf(id);

    if (index === -1) {
      this.addToAlbum(id);
    } else {
      this.removeFromAlbum(id);
    }

    // this.updateShowingCards(album);
  }

  isfavorite(id: string) {
    return this.albumSubject.value.includes(id);
  }
}
