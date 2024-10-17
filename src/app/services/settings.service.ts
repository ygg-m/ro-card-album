import { inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  storage = inject(LocalStorageService);

  visibility: { [key: string]: boolean } = {
    menu: true,
    settings: false,
    customCardDesign: true,
    disableFlip: false,
    searchBar: true,
    searchParameters: false,
    sort: false,
  };

  cardFull: { [key: string]: number | string } = {
    album: 'complete',
    id: 0,
  };

  cardArray: { [key: string]: number } = {
    randomCards: 6,
    itemsPerPage: 25,
    currentPage: 0,
  };

  navigationOpacitySource = new BehaviorSubject<number>(0.1);
  navigationOpacity$ = this.navigationOpacitySource.asObservable();

  setNavigationOpacity(opacity: number) {
    this.navigationOpacitySource.next(opacity);
    this.save();
  }

  upscaleSource = new BehaviorSubject<{ [key: string]: string }>({
    model: 'realesrgan',
    scale: 'original',
  });

  upscale$ = this.upscaleSource.asObservable();
  setUpscale(newUpscale: { [key: string]: string }) {
    this.upscaleSource.next(newUpscale);
    this.upscale = newUpscale;
    this.save();
  }

  updateUpscaleProperty(key: string, value: string) {
    const currentUpscale = this.upscaleSource.value;
    this.upscaleSource.next({ ...currentUpscale, [key]: value });
    this.upscale[key] = value;
    this.save();
  }

  upscale: { [key: string]: string } = {
    model: 'realesrgan',
    scale: 'original',
  };

  sort: { [key: string]: string } = {
    complete: 'default',
    favorites: 'default',
  };

  constructor() {
    const visibility = localStorage.getItem('visibility');
    const cardArray = localStorage.getItem('cardArray');
    const upscale = localStorage.getItem('upscale');
    const currentAlbum = localStorage.getItem('currentAlbum');

    if (visibility) this.visibility = JSON.parse(visibility);
    if (cardArray) this.cardArray = JSON.parse(cardArray);
    if (upscale) this.setUpscale(JSON.parse(upscale));
    if (upscale) this.upscale = JSON.parse(upscale);
    if (currentAlbum) this.cardFull['currentAlbum'] = JSON.parse(currentAlbum);
  }

  toggle(key: string) {
    this.visibility[key] = !this.visibility[key];
    this.save();
  }

  toggleToFalse(key: string) {
    this.visibility[key] = false;
    this.save();
  }

  changeNumPerPage(opt: number) {
    this.cardArray['itemsPerPage'] = opt;
    this.save();
  }

  changeCurrentPage(opt: number) {
    this.cardArray['currentPage'] = opt;
    this.save();
  }

  private save() {
    this.storage.setItem('visibility', JSON.stringify(this.visibility));
    this.storage.setItem('cardArray', JSON.stringify(this.cardArray));
    this.storage.setItem('upscale', JSON.stringify(this.upscale));
    this.storage.setItem('card full', JSON.stringify(this.cardFull));
    this.storage.setItem(
      'navigationOpacity',
      this.navigationOpacitySource.value.toString(),
    );
  }
}
