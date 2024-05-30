import { inject, Injectable } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  storage = inject(LocalStorageService);

  menu_open: boolean;
  num_of_random_cards = 6;
  items_per_page: number = 50;
  items_per_page_variance: number = 5;

  no_back_card: boolean = false;

  search_include_description: boolean = false;

  image_scale: string = 'original';
  upscale_model: string = 'nomos';

  original_scale = true; // original card scale flag
  HQ_2x = false; // upscale flag
  HQ_3x = false; // upscale flag
  HQ_4x = false; // upscale flag
  Model_Nomos = false; // Model by Phhofm
  Model_LSDIRplus = false; // Model by Phhofm
  Model_Anime = false; // Default Digital Art Model

  constructor() {
    this.init();
  }

  init(option?: string) {
    switch (option) {
      case 'menu':
        const menuSetting = this.storage.getItem('menu_open');
        if (menuSetting !== null) this.menu_open = menuSetting === 'true';
        break;
      case 'items_per_page':
        const itemsPerPageSetting = this.storage.getItem('items_per_page');
        if (itemsPerPageSetting !== null)
          this.items_per_page = Number(itemsPerPageSetting);
        break;
      case 'items_per_page_variance':
        const itemsPerPageVarianceSetting = this.storage.getItem(
          'items_per_page_variance',
        );
        if (itemsPerPageVarianceSetting !== null)
          this.items_per_page_variance = Number(itemsPerPageVarianceSetting);
        break;
      case 'num_of_random_cards':
        const numOfRandomCardsSetting = this.storage.getItem(
          'num_of_random_cards',
        );
        if (numOfRandomCardsSetting !== null)
          this.num_of_random_cards = Number(numOfRandomCardsSetting);
        break;
      case 'no_back_card':
        const noBackCardSett = this.storage.getItem('no_back_card');
        if (noBackCardSett !== null)
          this.no_back_card = noBackCardSett === 'true';
        break;
      default:
        this.init('menu');
        this.init('items_per_page');
        this.init('items_per_page_variance');
        this.init('num_of_random_cards');
        this.init('no_back_card');
    }
  }

  toggleMenu() {
    this.menu_open = !this.menu_open;

    this.save('menu_open');
  }

  // PAGINATION

  changeNumPerPage(opt: string | number) {
    const isNumber = typeof opt === 'number';

    switch (opt) {
      case 'up':
        if (this.items_per_page == 1) this.items_per_page += 4;
        else this.items_per_page += this.items_per_page_variance;
        break;
      case 'down':
        this.items_per_page -= this.items_per_page_variance;
        if (this.items_per_page < 1) this.items_per_page = 1;
        break;
      default:
        if (isNumber) this.items_per_page = opt;
    }

    this.save('items_per_page');
  }

  changeNumPerPageVariance(opt: string | number) {
    const isNumber = typeof opt === 'number';

    switch (opt) {
      case 'up':
        this.items_per_page_variance += 5;
        break;
      case 'down':
        this.items_per_page_variance -= 5;
        break;
      default:
        if (isNumber) this.items_per_page_variance = opt;
    }

    this.save('items_per_page_variance');
  }

  // Random Card
  setNumOfRandomCards(num: string | number) {
    switch (num) {
      case 'up':
        this.num_of_random_cards++;
        break;
      case 'down':
        if (this.num_of_random_cards > 1) this.num_of_random_cards--;
        break;
      default:
        if (typeof num == 'number') this.num_of_random_cards = num;
    }

    this.storage.setItem(
      'num_of_random_cards',
      this.num_of_random_cards.toString(),
    );
  }

  save(item: string) {
    switch (item) {
      case 'menu':
        this.storage.setItem('menu_open', this.menu_open.toString());
        break;
      case 'items_per_page':
        this.storage.setItem('items_per_page', this.items_per_page.toString());
        break;
      case 'items_per_page_variance':
        this.storage.setItem(
          'items_per_page_variance',
          this.items_per_page_variance.toString(),
        );
        break;
      case 'num_of_random_cards':
        this.storage.setItem(
          'num_of_random_cards',
          this.num_of_random_cards.toString(),
        );
        break;
      default:
        this.save('menu');
        this.save('items_per_page');
        this.save('items_per_page_variance');
        this.save('num_of_random_cards');
        this.save('num_of_random_cards');
    }
  }
}
