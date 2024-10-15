import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardsService } from '@/services/cards.service';
import { SearchService } from '@/services/search.service';
import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CardComponent } from './card/card.component';
import { CardsFoundComponent } from './cards-found/cards-found.component';
import { CardsPerPageComponent } from './cards-per-page/cards-per-page.component';
import { PaginationComponent } from './pagination/pagination.component';


@Component({
  selector: 'app-card-list',
  standalone: true,
  imports: [
    CommonModule,
    CardComponent,
    CardsFoundComponent,
    CardsPerPageComponent,
    PaginationComponent,
    TooltipDirective,
    RouterOutlet,
  ],
  templateUrl: './card-list.component.html',
  styleUrl: './card-list.component.scss',
})
export class CardListComponent implements OnInit, OnChanges {
  setting = inject(SettingsService);
  search = inject(SearchService);
  cards = inject(CardsService);

  @Input() card_id_list: string[];

  currentPage: number = this.setting.cardArray['currentPage'];
  pages_array: number[];
  cards_showing: string[];

  ngOnChanges(changes: SimpleChanges): void {
    if ('card_id_list' in changes) this.update();
  }

  ngOnInit(): void {
    this.update();
  }

  totalPages(): number {
    return Math.ceil(
      this.card_id_list.length / this.setting.cardArray['itemsPerPage'],
    );
  }

  itemsToShow(): any[] {
    const startIndex =
      this.currentPage * this.setting.cardArray['itemsPerPage'];
    const endIndex = startIndex + this.setting.cardArray['itemsPerPage'];
    return this.card_id_list.slice(startIndex, endIndex);
  }

  changePage(num: string | number) {
    const isNumber = typeof num === 'number';
    const lessThanTotalPages = this.currentPage < this.totalPages() - 1;
    const moreThanZero = this.currentPage > 0;
    const lastIndex = this.totalPages() - 1;

    switch (num) {
      case 'next':
        if (lessThanTotalPages) this.currentPage++;
        break;
      case 'prev':
        if (moreThanZero) this.currentPage--;
        break;
      case 'first':
        this.currentPage = 0;
        break;
      case 'last':
        this.currentPage = lastIndex;
        break;
      default:
        if (isNumber) this.currentPage = num;
    }

    this.setting.changeCurrentPage(this.currentPage);
    this.update('cards_showing');
  }

  createPagination(): number[] {
    const pages = Array.from(
      { length: this.totalPages() },
      (_, index) => index + 1,
    );

    if (this.currentPage > this.totalPages() - 1)
      this.currentPage = this.totalPages() - 1;

    if (this.currentPage < 0) this.currentPage = 0;

    return pages;
  }

  changeNumPerPage(opt: number) {
    this.setting.changeNumPerPage(opt);
    this.update();
  }

  update(opt?: string) {
    switch (opt) {
      case 'pages_array':
        this.pages_array = this.createPagination();
        break;
      case 'cards_showing':
        this.cards_showing = this.itemsToShow();
        break;
      default:
        this.update('pages_array');
        this.update('cards_showing');
        this.changePage(
          this.setting.cardArray['currentPage'] > this.totalPages()
            ? 0
            : this.setting.cardArray['currentPage'],
        );
    }
  }

  onSelectedValueChange(value: number) {
    this.setting.changeNumPerPage(value);
    this.update();
  }
}
