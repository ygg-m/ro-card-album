import { CardListComponent } from '@/components/card-list/card-list.component';
import { SearchComponent } from '@/components/search/search.component';
import { CardsService } from '@/services/cards.service';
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

  all_cards: string[];
  showing_cards: string[];

  ngOnInit() {
    this.all_cards = this.cards.album_complete;
    this.showing_cards = this.cards.album_complete;
  }

  makeSearch(result: string[]) {
    this.showing_cards = result;
  }
}
