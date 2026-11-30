import { effect, inject, Injectable, signal } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  storage = inject(LocalStorageService);

  theme = signal<string>(this.storage.getItem('theme') ?? 'light');

  constructor() {
    this.changeTheme(this.storage.getItem('theme') ?? 'light');

    effect(() => {
      this.storage.setItem('theme', this.theme());
    });
  }

  toggleTheme() {
    this.theme.update((theme) => (theme === 'light' ? 'dark' : 'light'));
  }

  changeTheme(theme: string) {
    this.theme.set(theme);
    this.storage.setItem('theme', theme);
    document.body.setAttribute('class', `theme-${theme}`);
  }
}
