import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

interface Settings {
  // Base
  custom_card_design: boolean;
  ui_background_opacity: number;
  number_of_card_per_page: number;
  theme: 'Light' | 'Dark';
  upscale_on_full_card_page: 'None' | '2x' | '3x' | '4x';
  apply_upscale_to_card_list: boolean;
  card_size_on_card_list: number;

  // TODO
  number_of_random_cards: number;
  sort: 'ID' | 'ABC' | '3x' | '4x';
}

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private settingsSubject = new BehaviorSubject<Settings>({
    // Base
    custom_card_design: true,
    ui_background_opacity: 0.2,
    number_of_card_per_page: 15,
    theme: 'Light',
    upscale_on_full_card_page: '3x',
    apply_upscale_to_card_list: false,
    card_size_on_card_list: 1,

    // TODO
    number_of_random_cards: 6,
    sort: 'ID',
  });
  settings$ = this.settingsSubject.asObservable();

  getSettings(): Settings {
    return this.settingsSubject.value;
  }

  getSettingsItem(key: keyof Settings): number | boolean | string {
    return this.settingsSubject.value[key];
  }

  setSettingsItem<K extends keyof Settings>(key: K, value: Settings[K]): void {
    this.settingsSubject.next({
      ...this.settingsSubject.value,
      [key]: value,
    });
    this.saveToLocalStorage();
  }

  toggleSetting(key: keyof Settings): void {
    const currentValue = this.settingsSubject.value[key];
    this.setSettingsItem(key, !currentValue);
  }

  // Storage Methods
  private loadFromLocalStorage(): void {
    const loadItem = <T>(key: string, subject: BehaviorSubject<T>): void => {
      const item = localStorage.getItem(key);
      if (item) {
        try {
          const parsedItem = JSON.parse(item);
          subject.next(parsedItem);
        } catch (e) {
          console.error(`Error parsing ${key} from localStorage:`, e);
        }
      }
    };

    loadItem('settings', this.settingsSubject);
  }

  private saveToLocalStorage(): void {
    const saveItem = <T>(key: string, value: T): void => {
      localStorage.setItem(key, JSON.stringify(value));
    };

    saveItem('settings', this.settingsSubject.value);
  }
}
