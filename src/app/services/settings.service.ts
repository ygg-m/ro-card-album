import { inject, Injectable } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  storage = inject(LocalStorageService);

  menu_open: boolean;

  constructor() {
    this.initializeSettings();
  }

  initializeSettings(): void {
    const menuSetting = this.storage.getItem('menu_open');
    if (menuSetting !== null) this.menu_open = menuSetting === 'true';

  }

  toggleMenu() {
    this.menu_open = !this.menu_open;

    this.storage.setItem('menu_open', this.menu_open.toString());
  }
}
