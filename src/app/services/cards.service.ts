import { card_data } from '@/data/card_data';
import { monster_data } from '@/data/monster_data';
import { CardData, CardDataItem } from '@/types/cardData';
import { Monster, MonsterData } from '@/types/monsterData';
import { inject, Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class CardsService {
  readonly MAX_INITIAL_IMAGES = 30;
  readonly DEFAULT_CARD = {
    aegisName: 'Smile_Giver_Card',
    name: 'Smile Giver Card',
    unidName: 'Smile Giver Card',
    resName: '이름없는카드',
    unidResName: '이름없는카드',
    description:
      'Increase neutral property magical damage by 10%, MSP - 25%.\n------------------------\nWhen equipped with Lady Solace Card and base level is 200 or higher,\n  \nIncrease neutral property magical damage by additional 15% per 40 base INT.\n------------------------\nClass : ^777777Card^000000\nCompound on : ^777777Garment^000000\nWeight : ^7777771^000000',
    unidDescription:
      'Increase neutral property magical damage by 10%, MSP - 25%.\n------------------------\nWhen equipped with Lady Solace Card and base level is 200 or higher,\n  \nIncrease neutral property magical damage by additional 15% per 40 base INT.\n------------------------\nClass : ^777777Card^000000\nCompound on : ^777777Garment^000000\nWeight : ^7777771^000000',
    compositionPos: 4,
    dateAdded: '2024-02-06',
    dropFrom: ['20845'],
    prefix: 'Smile',
    id: '300273',
    card_image_HD: '../src/assets/cardHD/300273.png',
    card_image_SD: '../src/assets/cardSD/300273.bmp',
  };
  readonly DEFAULT_MONSTER = {
    id: 3128,
    dbname: 'KICK_AND_KICK',
    name: 'Security Robot',
    sprite: '../../assets/sprites/3128.png',
    mvp: 0,
  };
  readonly storage = inject(LocalStorageService);

  // Random Cards
  num_of_random_cards = 6;
  random_cards: CardDataItem[];
  card_list: CardDataItem[];
  card_list_show: CardDataItem[];
  current_index: number = 0;

  // Card Selected
  card_selected: CardDataItem;
  card_selected_monsters: Monster[];

  cardIds: string[] = []; // Ids to Show
  cardList: string[] = []; // Full List of Cards to Show
  showCardList: string[] = []; // Cards being shown

  // Config
  loading = false; // Loading images flag
  path = this.getImagePath(); // Decides path to HD or SD images
  // Card List
  hqImages = true; // Card List HQ Images flag
  hqImagesChanged = new Subject<boolean>(); // Card List HQ Images Flag
  card_data_array = Object.entries(card_data);
  card_data_length = this.card_data_array.length;
  // Card Selected
  showCardInfo = false; // Card details flag
  otherMonsters: string[] = [];

  constructor() {
    this.initializeSettings();
    this.loadRandomCards();
  }

  initializeSettings(): void {
    const hqImagesSetting = this.storage.getItem('hq-images');
    if (hqImagesSetting !== null) this.hqImages = hqImagesSetting === 'true';

    const num_of_random_cardsSetting = this.storage.getItem(
      'num_of_random_cards'
    );
    if (num_of_random_cardsSetting !== null) {
      this.num_of_random_cards = Number(num_of_random_cardsSetting);
    }

    this.updatePath();
  }

  // Loads
  loadCards(): void {
    this.loading = true;
    const numInitialImages = Math.min(
      this.num_of_random_cards,
      this.MAX_INITIAL_IMAGES
    );

    const promises = this.cardIds.slice(0, numInitialImages).map((id) => {
      const imageUrl = this.getImageUrl(id);
      return this.loadImage(imageUrl).then(() => imageUrl);
    });

    Promise.all(promises)
      .then((cardIds) => {
        this.showCardList = cardIds;
        this.loading = false;
      })
      .catch(() => {
        console.error('An error occurred while loading images.');
        this.loading = false;
      });
  }

  loadMoreImages(): void {
    const startIndex = this.showCardList.length;
    const endIndex = Math.min(
      startIndex + this.MAX_INITIAL_IMAGES,
      this.cardList.length
    );

    const promises = this.cardList.slice(startIndex, endIndex).map((id) => {
      const imageUrl = this.getImageUrl(id);
      return this.loadImage(imageUrl).then(() => imageUrl);
    });

    Promise.all(promises).then((cardIds) => {
      this.showCardList.push(...cardIds);
      this.loading = false;
    });
  }

  loadImage(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve();
      img.onerror = () => reject();
      img.src = url;
    });
  }

  loadRandomCards() {
    this.getRandomCards();
    this.card_list = this.random_cards;
  }

  loadAllCards() {
    this.card_list = Object.values(card_data);
  }

  // Toggles
  toggleHQImages(): void {
    this.hqImages = !this.hqImages;
    this.updatePath();
    this.storage.setItem('hq-images', this.hqImages.toString());
    this.hqImagesChanged.next(this.hqImages);
  }

  openCardInfo(): void {
    this.showCardInfo = true;
  }

  closeCardInfo(): void {
    this.showCardInfo = false;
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
    return this.hqImages ? '../../assets/cardHD/' : '../../assets/cardSD/';
  }

  getRandomCards(): void {
    const random_cards = [];

    for (let i = 0; i < this.num_of_random_cards; i++) {
      random_cards.push(this.getRandomCard());
    }

    this.random_cards = random_cards;
  }

  getRandomCard() {
    const index = Object.keys(card_data);
    return card_data[index[Math.floor(Math.random() * index.length)]];
  }

  getRandomId(): string {
    const randomIndex = Math.floor(Math.random() * this.card_data_length);
    return this.card_data_array[randomIndex][0];
  }

  getAllCards(): void {}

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
      this.num_of_random_cards.toString()
    );
  }

  decreaseNumOfRandomCards(): void {
    if (this.num_of_random_cards > 1) {
      this.num_of_random_cards--;
      this.storage.setItem(
        'num_of_random_cards',
        this.num_of_random_cards.toString()
      );
    }
  }
}
