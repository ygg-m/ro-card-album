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
  custom_card_design: boolean = true;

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
        const sMenu = this.storage.getItem('menu_open');
        if (sMenu !== null) this.menu_open = sMenu === 'true';
        break;
      case 'items_per_page':
        const sItemPerPage = this.storage.getItem('items_per_page');
        if (sItemPerPage !== null) this.items_per_page = Number(sItemPerPage);
        break;
      case 'items_per_page_variance':
        const sItemPerPageVar = this.storage.getItem('items_per_page_variance');
        if (sItemPerPageVar !== null)
          this.items_per_page_variance = Number(sItemPerPageVar);
        break;
      case 'num_of_random_cards':
        const sNumRandomCard = this.storage.getItem('num_of_random_cards');
        if (sNumRandomCard !== null)
          this.num_of_random_cards = Number(sNumRandomCard);
        break;
      case 'no_back_card':
        const sBackCard = this.storage.getItem('no_back_card');
        if (sBackCard !== null) this.no_back_card = sBackCard === 'true';
        break;
      case 'custom_card_design':
        const sCustomCard = this.storage.getItem('custom_card_design');
        if (sCustomCard !== null) this.no_back_card = sCustomCard === 'true';
        break;
      default:
        this.init('menu');
        this.init('items_per_page');
        this.init('items_per_page_variance');
        this.init('num_of_random_cards');
        this.init('no_back_card');
        this.init('custom_card_design');
    }
  }

  toggle(opt: string) {
    switch (opt) {
      case 'menu':
        this.menu_open = !this.menu_open;
        this.save('menu_open');
        break;
      case 'custom_card_design':
        this.custom_card_design = !this.custom_card_design;
        this.save('custom_card_design');
        break;
      case 'no_back_card':
        this.no_back_card = !this.no_back_card;
        this.save('no_back_card');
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
      case 'custom_card_design':
        this.storage.setItem(
          'custom_card_design',
          this.custom_card_design.toString(),
        );
        break;
      case 'no_back_card':
        this.storage.setItem('no_back_card', this.no_back_card.toString());
        break;
      default:
        this.save('menu');
        this.save('items_per_page');
        this.save('items_per_page_variance');
        this.save('num_of_random_cards');
        this.save('custom_card_design');
    }
  }
}
