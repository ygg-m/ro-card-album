import { card_data } from '@/data/card_data';
import { monster_data } from '@/data/monster_data';
import { CardDataItem } from '@/types/cardData';
import { Monster } from '@/types/monsterData';
import { inject, Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class CardsService {
  readonly MAX_INITIAL_IMAGES = 30;
  readonly storage = inject(LocalStorageService);

  // Cards Control
  num_of_random_cards = 6; // num of cards to get from shuffle
  card_list: CardDataItem[]; // card list to show
  card_list_show: string[]; // control list of cards visible
  current_index: number = 0; // control card showcase

  // ID Lists
  all_cards: string[] = Object.values(card_data).map((e) => e.id);
  random_cards: string[];
  favorite_cards: string[];

  getAllCards() {}

  cardIds: string[] = []; // Ids to Show
  cardList: string[] = []; // Full List of Cards to Show
  showCardList: string[] = []; // Cards being shown

  // Config
  favorites: string[] = [];
  menu_open: boolean = false;
  loading = false; // loading images flag
  path = this.getImagePath(); // decides path to HD or SD images
  original_scale = true; // original card scale flag
  HQ_2x = false; // upscale flag
  HQ_3x = false; // upscale flag
  HQ_4x = false; // upscale flag
  Model_Nomos = false; // Model by Phhofm
  Model_LSDIRplus = false; // Model by Phhofm
  Model_Anime = false; // Default Digital Art Model

  // ------------------------------
  // OLD
  hqImages = true; // Card List HQ Images flag
  hqImagesChanged = new Subject<boolean>(); // Card List HQ Images Flag
  // ------------------------------

  // Card Selected
  card_showcase = false; // Card details flag
  otherMonsters: string[] = [];

  constructor() {
    this.initializeSettings();
    this.loadRandomCards();
  }

  initializeSettings(): void {
    const hqImagesSetting = this.storage.getItem('hq-images');
    if (hqImagesSetting !== null) this.hqImages = hqImagesSetting === 'true';

    const favoriteSetting = this.storage.getItem('favorites');
    if (favoriteSetting !== null) this.favorites = JSON.parse(favoriteSetting);

    const num_of_random_cardsSetting = this.storage.getItem(
      'num_of_random_cards',
    );
    if (num_of_random_cardsSetting !== null) {
      this.num_of_random_cards = Number(num_of_random_cardsSetting);
    }

    this.updatePath();
  }

  // Load more images for the showCardList
  loadMoreImages() {
    const startIndex = this.card_list_show.length;
    const endIndex = Math.min(
      startIndex + this.MAX_INITIAL_IMAGES,
      this.card_list.length,
    );

    const imageUrls = this.card_list.slice(startIndex, endIndex).map((card) => {
      const imageUrl = this.getImageUrl(card.id);
      return imageUrl;
    });

    this.card_list_show.push(...imageUrls);
  }

  // Function to load an image asynchronously
  loadImage(url: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => reject();
      img.src = url;
    });
  }

  loadRandomCards() {
    this.card_list = this.getRandomCards();
    this.card_list_show = this.card_list
      .slice(0, Math.min(this.MAX_INITIAL_IMAGES, this.card_list.length))
      .map((card) => {
        const imageUrl = this.getImageUrl(card.id);
        return imageUrl;
      });
  }

  loadFavoriteCards() {
    this.card_list = this.getFavoriteCards();
    this.card_list_show = this.card_list
      .slice(0, Math.min(this.MAX_INITIAL_IMAGES, this.card_list.length))
      .map((card) => {
        const imageUrl = this.getImageUrl(card.id);
        return imageUrl;
      });
  }

  loadAllCards() {
    this.card_list = Object.values(card_data);
    this.card_list_show = this.card_list
      .slice(0, Math.min(this.MAX_INITIAL_IMAGES, this.card_list.length))
      .map((card) => {
        const imageUrl = this.getImageUrl(card.id);
        return imageUrl;
      });
  }

  // Toggles
  toggleHQImages(): void {
    this.hqImages = !this.hqImages;
    this.updatePath();
    this.storage.setItem('hq-images', this.hqImages.toString());
    this.hqImagesChanged.next(this.hqImages);
  }

  // Updates
  updatePath(): void {
    this.path = this.getImagePath();
  }

  // Sets
  setCardIds(ids: string[]): void {
    this.cardIds = ids;
  }

  increaseIndex() {
    this.current_index = (this.current_index + 1) % this.card_list.length;
  }

  decreaseIndex() {
    this.current_index =
      (this.current_index - 1 + this.card_list.length) % this.card_list.length;
  }

  // Gets
  getImagePath(): string {
    return this.hqImages
      ? '../../assets/card_upscale_4x/'
      : '../../assets/card_original/';
  }

  getUpscaleUrl(num: string, id: string): string {
    return `../../assets/card_upscale_${num}/${id}.png`;
  }

  shuffleCardList() {
    const length = this.card_list.length;
    const shuffledList = [];

    for (let i = 0; i < length; i++) {
      shuffledList.push();
    }
  }

  getRandomCards(): CardDataItem[] {
    const random_cards = [];

    for (let i = 0; i < this.num_of_random_cards; i++) {
      random_cards.push(this.getRandomCard());
    }

    return random_cards;
  }

  getRandomCard() {
    const index = Object.keys(card_data);
    return card_data[index[Math.floor(Math.random() * index.length)]];
  }

  getRandomId(): string {
    const randomIndex = Math.floor(
      Math.random() * Object.entries(card_data).length,
    );
    return Object.entries(card_data)[randomIndex][0];
  }

  getFavoriteCards() {
    return Object.entries(card_data)
      .map((e) => e[1])
      .filter((e) => this.favorites.includes(e.id));
  }

  getImageExtension(): string {
    return this.hqImages ? 'png' : 'bmp';
  }

  getCardInfo(id: string): CardDataItem {
    return card_data[id];
  }

  getImageUrl(id: string): string {
    return `${this.path}${id}.${this.getImageExtension()}`;
  }

  getMonsterListInfo(): Monster[] {
    const monster_list = [];
    const current_card = this.card_list[this.current_index];

    if (current_card.dropFrom?.length > 0)
      for (let monster_id of current_card.dropFrom) {
        const monster_info = this.getMonsterInfo(monster_id);

        if (monster_info !== undefined) monster_list.push(monster_info);
      }

    return monster_list;
  }

  getMonsterInfo(id: string): Monster {
    return monster_data[id];
  }

  // Config
  increaseNumOfRandomCards(): void {
    this.num_of_random_cards++;

    this.storage.setItem(
      'num_of_random_cards',
      this.num_of_random_cards.toString(),
    );
  }

  decreaseNumOfRandomCards(): void {
    if (this.num_of_random_cards > 1) {
      this.num_of_random_cards--;

      this.storage.setItem(
        'num_of_random_cards',
        this.num_of_random_cards.toString(),
      );
    }
  }

  toggleFavorite(id: string) {
    const index = this.favorites.indexOf(id);

    if (index === -1) {
      this.favorites.push(id);
    } else {
      this.favorites.splice(index, 1);
    }

    this.storage.setItem('favorites', JSON.stringify(this.favorites));
  }

  isfavorite(id: string) {
    return this.favorites.includes(id);
  }
}
