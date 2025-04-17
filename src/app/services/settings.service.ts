import {
  CardArray,
  CardFull,
  Sort,
  Style,
  Upscale,
  Visibility,
} from '@/types/settings';
import {
  effect,
  inject,
  Injectable,
  signal,
  WritableSignal,
} from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private storage = inject(LocalStorageService);

  // Visibility Settings
  visibilityConfig = signal<Visibility>({
    // Boolean
    menu: false,
    settings: false,
    customCardDesign: true,
    disableFlip: false,
    searchBar: true,
    searchParameters: false,
    sort: false,

    // Number
    uiBackgroundOpacity: 0.3,
    cardsPerPage: 25,
  });

  styleConfig = signal<Style>({
    theme: 'light',
    uiBackgroundOpacity: 0.3,
  });

  toggleVisibilityConfig(key: keyof Visibility): void {
    this.visibilityConfig.update((current) => ({
      ...current,
      [key]: !current[key],
    }));

    this.saveToLocalStorage(key, this.visibilityConfig);
  }

  constructor() {
    this.loadFromLocalStorage();

    effect(() => {
      localStorage.setItem(
        'visibility',
        JSON.stringify(this.visibilityConfig()),
      );

      localStorage.setItem('style', JSON.stringify(this.styleConfig()));
    });
  }

  //
  // BEHAVIOR SUBJECTS
  //
  // Visibility Settings
  private visibilitySubject = new BehaviorSubject<any>({
    menu: false,
    settings: false,
    customCardDesign: true,
    disableFlip: false,
    searchBar: true,
    searchParameters: false,
    sort: false,
  });
  visibility$ = this.visibilitySubject.asObservable();

  // Card Full Settings
  private cardFullSubject = new BehaviorSubject<CardFull>({
    album: 'complete',
    id: 0,
  });
  cardFull$ = this.cardFullSubject.asObservable();

  // Card Array Settings
  private cardArraySubject = new BehaviorSubject<CardArray>({
    randomCards: 6,
    itemsPerPage: 25,
    currentPage: 0,
  });
  cardArray$ = this.cardArraySubject.asObservable();

  // Navigation Settings
  private navigationOpacitySubject = new BehaviorSubject<number>(0.65);
  navigationOpacity$ = this.navigationOpacitySubject.asObservable();

  // Upscale Settings
  private upscaleSubject = new BehaviorSubject<Upscale>({
    model: 'realesrgan',
    scale: 'original',
  });
  upscale$ = this.upscaleSubject.asObservable();

  // Sort Settings
  private sortSubject = new BehaviorSubject<Sort>({
    complete: 'default',
    favorites: 'default',
  });
  sort$ = this.sortSubject.asObservable();

  // Visibility Methods
  getVisibility(): Visibility {
    return this.visibilitySubject.value;
  }

  getVisibilityItem(key: keyof Visibility): boolean {
    return this.visibilitySubject.value[key];
  }

  setVisibilityItem(key: keyof Visibility, value: boolean): void {
    this.visibilitySubject.next({
      ...this.visibilitySubject.value,
      [key]: value,
    });
    this.save();
  }

  toggleVisibility(key: keyof Visibility): void {
    const currentValue = this.visibilitySubject.value[key];
    this.setVisibilityItem(key, !currentValue);
  }

  // Card Full Methods
  getCardFull(): CardFull {
    return this.cardFullSubject.value;
  }

  setCardFull(cardFull: Partial<CardFull>): void {
    this.cardFullSubject.next({
      ...this.cardFullSubject.value,
      ...cardFull,
    });
    this.save();
  }

  // Card Array Methods
  getCardArray(): CardArray {
    return this.cardArraySubject.value;
  }

  setCardArray(cardArray: Partial<CardArray>): void {
    this.cardArraySubject.next({
      ...this.cardArraySubject.value,
      ...cardArray,
    });
    this.save();
  }

  // Navigation Methods
  getNavigationOpacity(): number {
    return this.navigationOpacitySubject.value;
  }

  setNavigationOpacity(opacity: number): void {
    this.navigationOpacitySubject.next(opacity);
    this.save();
  }

  // Upscale Methods
  getUpscale(): Upscale {
    return this.upscaleSubject.value;
  }

  setUpscale(upscale: Partial<Upscale>): void {
    this.upscaleSubject.next({
      ...this.upscaleSubject.value,
      ...upscale,
    });
    this.save();
  }

  // Sort Methods
  getSort(): Sort {
    return this.sortSubject.value;
  }

  setSort(sort: Partial<Sort>): void {
    this.sortSubject.next({
      ...this.sortSubject.value,
      ...sort,
    });
    this.save();
  }

  // Storage Methods
  private saveToLocalStorage<T>(key: string, signal: WritableSignal<T>): void {
    try {
      const value = signal();
      const serializedValue = JSON.stringify(value);
      localStorage.setItem(key, serializedValue);
    } catch (e) {
      console.error(`Error saving ${key} to localStorage:`, e);
    }
  }

  private loadFromLocalStorage(): void {
    const loadItem = <T>(key: string, signal: WritableSignal<T>): void => {
      const item = localStorage.getItem(key);

      if (item) {
        try {
          const parsedItem = JSON.parse(item);
          signal.set(parsedItem);
        } catch (e) {
          console.error(`Error parsing ${key} from localStorage:`, e);
        }
      }
    };

    loadItem('visibility', this.visibilityConfig);
    loadItem('style', this.styleConfig);

    // console.log(this.visibilityConfig());

    // const loadItem = <T>(key: string, subject: BehaviorSubject<T>): void => {
    //   const item = this.storage.getItem(key);
    //   if (item) {
    //     try {
    //       const parsedItem = JSON.parse(item);
    //       subject.next(parsedItem);
    //     } catch (e) {
    //       console.error(`Error parsing ${key} from localStorage:`, e);
    //     }
    //   }
    // };

    // loadItem('visibility', this.visibilitySubject);
    // loadItem('cardArray', this.cardArraySubject);
    // loadItem('upscale', this.upscaleSubject);
    // loadItem('cardFull', this.cardFullSubject);
    // loadItem('sort', this.sortSubject);

    const navigationOpacity = this.storage.getItem('navigationOpacity');
    if (navigationOpacity) {
      this.navigationOpacitySubject.next(parseFloat(navigationOpacity));
    }
  }

  private save(): void {
    // const saveItem = <T>(key: string, signal: Signal<T>) => {
    //   localStorage.setItem(key, JSON.stringify(signal()));
    // };
    // saveItem('visibility', this.visibilityConfig);
    // console.log(this.visibilityConfig());
    // const saveItem = <T>(key: string, value: T): void => {
    //   this.storage.setItem(key, JSON.stringify(value));
    // };
    // saveItem('visibility', this.visibilitySubject.value);
    // saveItem('cardArray', this.cardArraySubject.value);
    // saveItem('upscale', this.upscaleSubject.value);
    // saveItem('cardFull', this.cardFullSubject.value);
    // saveItem('sort', this.sortSubject.value);
    // this.storage.setItem(
    //   'navigationOpacity',
    //   this.navigationOpacitySubject.value.toString(),
    // );
  }
}
