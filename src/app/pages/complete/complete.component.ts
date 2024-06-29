import { CardListComponent } from '@/components/card-list/card-list.component';
import { SearchParametersComponent } from '@/components/search-parameters/search-parameters.component';
import { SearchComponent } from '@/components/search/search.component';
import { SortComponent } from '@/components/sort/sort.component';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { SearchService } from '@/services/search.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';

@Component({
  selector: 'app-complete',
  standalone: true,
  imports: [
    CommonModule,
    CardListComponent,
    SearchComponent,
    SortComponent,
    SearchParametersComponent,
    TooltipDirective,
  ],
  templateUrl: './complete.component.html',
  styleUrl: './complete.component.scss',
})
export class CompleteComponent implements OnInit {
  cards = inject(CardsService);
  search = inject(SearchService);
  storage = inject(LocalStorageService);
  searchQuerry: string;

  album: string[];
  showing_cards: string[];

  show: { [key: string]: boolean } = {
    tune: false,
    sort: false,
  };

  toggle(option: string) {
    this.show[option] = !this.show[option];
  }

  ngOnInit() {
    this.album = this.cards.album['complete'];
    this.searchQuerry = localStorage.getItem('search_complete') || '';

    const showing_cards = localStorage.getItem('complete_showing_cards');

    this.showing_cards = showing_cards
      ? JSON.parse(showing_cards)
      : this.cards.album['complete'];
  }

  saveQuerry(value: string) {
    this.searchQuerry = value;
    localStorage.setItem('search_complete', value);
  }

  makeSearch(result: string[]) {
    this.showing_cards = result;

    localStorage.setItem(
      'complete_showing_cards',
      JSON.stringify(this.showing_cards),
    );
  }

  sortAlbum(result: string[]) {
    this.album = result;
    this.showing_cards = this.search.search(this.searchQuerry, result);
  }
}
