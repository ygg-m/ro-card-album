import { CardListComponent } from '@/components/card-list/card-list.component';
import { SearchComponent } from '@/components/search/search.component';
import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { SearchService } from '@/services/search.service';
import { Component, inject, OnInit } from '@angular/core';

@Component({
  selector: 'app-complete',
  standalone: true,
  imports: [CardListComponent, SearchComponent],
  templateUrl: './complete.component.html',
  styleUrl: './complete.component.scss',
})
export class CompleteComponent implements OnInit {
  cards = inject(CardsService);
  search = inject(SearchService);
  storage = inject(LocalStorageService);
  searchQuerry: string;

  all_cards: string[];
  showing_cards: string[];

  ngOnInit() {
    this.all_cards = this.cards.album_complete;
    this.searchQuerry = localStorage.getItem('search_complete');

    const showing_cards = localStorage.getItem('all_cards_showing_cards');

    this.showing_cards = showing_cards
      ? JSON.parse(showing_cards)
      : this.cards.album_complete;
  }

  saveQuerry(value: string) {
    localStorage.setItem('search_complete', value);
  }

  makeSearch(result: string[]) {
    this.showing_cards = result;

    localStorage.setItem(
      'all_cards_showing_cards',
      JSON.stringify(this.showing_cards),
    );
  }
}
