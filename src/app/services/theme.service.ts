import { effect, inject, Injectable, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  storage = inject(LocalStorageService);
  sanitizer = inject(DomSanitizer);

  theme = signal<string>(this.storage.getItem('theme') ?? 'light');

  constructor() {
    this.changeTheme(this.storage.getItem('theme') ?? 'light');

    effect(() => {
      this.storage.setItem('theme', this.theme());
    });
  }

  getThemeURL(opt: string) {
    return this.sanitizer.bypassSecurityTrustResourceUrl(`${opt}.css`);
  }

  changeTheme(theme: string) {
    this.theme.set(theme);
    this.storage.setItem('theme', theme);
    document.body.setAttribute('class', `theme-${theme}`);
  }
}
