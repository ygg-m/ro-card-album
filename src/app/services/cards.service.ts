import { card_data } from '@/data/card_data';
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

  util = inject(UtilService);
  setting = inject(SettingsService);

  // Cards Control

  // ID Lists
  album_show$ = new BehaviorSubject<string[]>([]);
  album_items$ = this.album_show$.asObservable();
  album_complete: string[] = Object.values(card_data).map((e) => e.id);
  album_random: string[] = this.util.getRandomItems(
    this.album_complete,
    this.setting.num_of_random_cards,
  );
  album_favorite: string[] = [];

  constructor() {
    this.init();
  }

  init(): void {
    this.album_show$.next(Object.values(card_data).map((e) => e.id));

    const favorites = this.storage.getItem('favorites');
    if (favorites !== null) this.album_favorite = JSON.parse(favorites);
  }

  showAlbum(album: string) {
    switch (album) {
      case 'all':
        this.album_show$.next(this.album_complete);
        break;
      case 'random':
        this.album_show$.next(this.album_random);
        break;
      case 'favorite':
        this.album_show$.next(this.album_favorite);
        break;
      default:
        this.album_show$.next(this.album_random);
    }
  }

  updateAlbum(album?: string) {
    switch (album) {
      case 'all':
        this.album_complete = Object.values(card_data).map((e) => e.id);
        break;
      case 'random':
        this.album_random = this.util.getRandomItems(
          this.album_complete,
          this.setting.num_of_random_cards,
        );
        break;
      case 'favorite':
        this.album_favorite = this.album_complete.filter((e) =>
          this.album_favorite.includes(e),
        );
        break;
      default:
        this.updateAlbum('all');
        this.updateAlbum('random');
        this.updateAlbum('favorite');
    }
  }

  // Gets
  getImagePath(): string {
    const base_path: string = '../../assets';
    let scale_path: string;
    let full_path: string;

    switch (this.setting.image_scale) {
      case 'original':
        return `${base_path}/card_original`;
      case '2x':
        scale_path = `${base_path}/card_upscale_2x`;
        break;
      case '3x':
        scale_path = `${base_path}/card_upscale_3x`;
        break;
      case '4x':
        scale_path = `${base_path}/card_upscale_4x`;
        break;
    }

    switch (this.setting.upscale_model) {
      case 'nomos':
        full_path = `${scale_path}/Nomos`;
        break;
      case 'lsdirplus':
        full_path = `${scale_path}/LSDIRplus`;
        break;
      case 'anime':
        full_path = `${scale_path}/Anime`;
        break;
    }

    return full_path;
  }

  getImageUrl(id: string): string {
    const path = this.getImagePath();
    const ex = this.setting.image_scale === 'original' ? 'bmp' : 'jpg';

    return `${path}/${id}.${ex}`;
  }

  toggleFavorite(id: string) {
    const index = this.album_favorite.indexOf(id);

    if (index === -1) {
      this.album_favorite.push(id);
    } else {
      this.album_favorite.splice(index, 1);
    }

    this.showAlbum('favorite');

    this.storage.setItem('favorites', JSON.stringify(this.album_favorite));
  }

  isfavorite(id: string) {
    return this.album_favorite.includes(id);
  }
}
