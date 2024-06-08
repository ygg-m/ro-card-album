import { inject, Injectable } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  storage = inject(LocalStorageService);

  menu_open: boolean = false;
  sett_open: boolean = false;
  custom_card_design: boolean = true;
  no_back_card: boolean = false;
  disable_flip: boolean = false;
  search_include_description: boolean = false;

  num_of_random_cards: number = 6;
  items_per_page: number = 25;
  items_per_page_variance: number = 5;

  upscale_model: string = 'realesrgan';
  scale: string = 'original_scale';

  constructor() {
    this.init();
  }

  private init(option?: string) {
    const settingsMap: { [key: string]: (value: string | null) => void } = {
      menu_open: (value) => (this.menu_open = value === 'true'),
      items_per_page: (value) => (this.items_per_page = Number(value)),
      items_per_page_variance: (value) =>
        (this.items_per_page_variance = Number(value)),
      num_of_random_cards: (value) =>
        (this.num_of_random_cards = Number(value)),
      no_back_card: (value) => (this.no_back_card = value === 'true'),
      custom_card_design: (value) =>
        (this.custom_card_design = value === 'true'),
      disable_flip: (value) => (this.disable_flip = value === 'true'),
      sett_open: (value) => (this.sett_open = value === 'true'),
      scale: (value) => (this.scale = value),
    };

    if (option && settingsMap[option]) {
      const value = this.storage.getItem(option);
      if (value !== null) settingsMap[option](value);
    } else {
      Object.keys(settingsMap).forEach((key) => this.init(key));
    }
  }

  changeScale(opt: string) {
    this.scale = opt;
    this.save('scale');
  }

  toggle(opt: string) {
    const toggles: { [key: string]: () => void } = {
      menu_open: () => (this.menu_open = !this.menu_open),
      custom_card_design: () =>
        (this.custom_card_design = !this.custom_card_design),
      no_back_card: () => (this.no_back_card = !this.no_back_card),
      disable_flip: () => (this.disable_flip = !this.disable_flip),
      sett_open: () => (this.sett_open = !this.sett_open),
      search_include_description: () =>
        (this.search_include_description = !this.search_include_description),
    };

    if (toggles[opt]) {
      toggles[opt]();
      this.save(opt);
    }
  }

  getValue(opt: string): boolean {
    const values: { [key: string]: boolean } = {
      menu_open: this.menu_open,
      custom_card_design: this.custom_card_design,
      no_back_card: this.no_back_card,
      disable_flip: this.disable_flip,
      sett_open: this.disable_flip,
      search_include_description: this.search_include_description,
    };

    return values[opt] ?? false;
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

  private save(item: string) {
    const values: { [key: string]: string } = {
      menu_open: this.menu_open.toString(),
      items_per_page: this.items_per_page.toString(),
      items_per_page_variance: this.items_per_page_variance.toString(),
      num_of_random_cards: this.num_of_random_cards.toString(),
      custom_card_design: this.custom_card_design.toString(),
      no_back_card: this.no_back_card.toString(),
      disable_flip: this.disable_flip.toString(),
      sett_open: this.sett_open.toString(),
      scale: this.scale.toString(),
    };

    if (values[item]) {
      this.storage.setItem(item, values[item]);
    }
  }
}
