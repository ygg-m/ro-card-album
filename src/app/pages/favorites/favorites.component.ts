import { CardListComponent } from '@/components/card-list/card-list.component';
import { CardComponent } from '@/components/card-list/card/card.component';
import { SearchComponent } from '@/components/search/search.component';
import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { SearchService } from '@/services/search.service';
import { CommonModule } from '@angular/common';
import { Component, effect, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, SearchComponent, CardListComponent, CardComponent],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.scss',
})
export class FavoritesComponent implements OnInit, OnDestroy {
  cards = inject(CardsService);
  search = inject(SearchService);
  storage = inject(LocalStorageService);

  searchQuerry: string = '';

  album: string[];
  showing_cards: string[];

  private subscriptions: Subscription = new Subscription();

  ngOnInit() {
    this.searchQuerry = localStorage.getItem('search_favorites') || '';

    // -------------------------------
    // Album Subscription
    // -------------------------------
    this.subscriptions.add(
      this.cards.albumFavorites$.subscribe((album) => {
        this.album = album;

        this.showing_cards = localStorage.getItem('favorites_showing_cards')
          ? JSON.parse(localStorage.getItem('favorites_showing_cards'))
          : album;

        const query = this.searchQuerry;
        const searchLength = this.search.search(query, album).length;
        const albumLength = album.length;

        if (albumLength === searchLength)
          this.cards.updateShowingCardsFavorites(album);
        else
          this.cards.updateShowingCardsFavorites(
            this.search.search(query, album),
          );
      }),
    );

    // -------------------------------
    // Showing Cards Subscription
    // -------------------------------
    this.subscriptions.add(
      this.cards.showingCards$.subscribe((showingCards) => {
        this.showing_cards = showingCards;
      }),
    );
  }

  saveQuerry(value: string) {
    this.searchQuerry = value;
    localStorage.setItem('search_favorites', value);
  }

  makeSearch(result: string[]) {
    this.showing_cards = result;

    localStorage.setItem(
      'favorites_showing_cards',
      JSON.stringify(this.showing_cards),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
