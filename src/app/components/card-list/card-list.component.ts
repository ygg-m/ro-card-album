import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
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
  ],
  templateUrl: './card-list.component.html',
})
export class CardListComponent implements OnInit, OnDestroy {
  cards = inject(CardsService);
  storage = inject(LocalStorageService);
  setting = inject(SettingsService);

  albumSubscription: Subscription;
  album_show: string[] = [];

  currentPage: number = 0;
  pages_array: number[];

  cards_showing: string[];

  ngOnInit(): void {
    this.albumSubscription = this.cards.album_show$.subscribe((items) => {
      this.album_show = items;
      this.update();
    });

    this.update();
  }

  ngOnDestroy(): void {
    if (this.albumSubscription) {
      this.albumSubscription.unsubscribe();
    }
  }

  totalPages(): number {
    return Math.ceil(this.album_show.length / this.setting.items_per_page);
  }

  itemsToShow(): any[] {
    const startIndex = this.currentPage * this.setting.items_per_page;
    const endIndex = startIndex + this.setting.items_per_page;
    return this.album_show.slice(startIndex, endIndex);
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

  changeNumPerPage(opt: string | number) {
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
        this.album_show = this.cards.album_show$.getValue();
        this.update('pages_array');
        this.update('cards_showing');
    }
  }
}
