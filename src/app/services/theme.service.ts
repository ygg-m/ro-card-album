import { effect, inject, Injectable, signal } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  storage = inject(LocalStorageService);
  theme = signal<string>(this.storage.getItem('theme') ?? 'default');

  constructor() {
    this.changeTheme(this.storage.getItem('theme'));
    effect(() => {
      this.storage.setItem('theme', this.theme());
    });
  }

  changeTheme(theme: string) {
    this.theme.set(theme);
    this.storage.setItem('theme', theme);
    document.body.setAttribute('class', `theme-${theme}`);
  }
}
