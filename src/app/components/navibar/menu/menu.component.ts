import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { SettingsService } from '@/services/settings.service';
import { Component, inject, Input, signal } from '@angular/core';
import { BtnComponent } from './btn/btn.component';
import { ThemeSelectorComponent } from './theme-selector/theme-selector.component';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [BtnComponent, ThemeSelectorComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent {
  setting = inject(SettingsService);
  cards = inject(CardsService);
  storage = inject(LocalStorageService);

  toggleMenu() {
    this.setting.toggleMenu();
  }

  completeAlbum() {
    this.cards.getAllCards();
  }

  getFavoriteAlbum() {
    this.cards.loadFavoriteCards();
  }

  shuffleCards() {}

  getRandomCards() {
    this.cards.loadRandomCards();
  }

  increaseNum() {
    this.cards.increaseNumOfRandomCards();
  }

  decreaseNum() {
    this.cards.decreaseNumOfRandomCards();
  }
}
