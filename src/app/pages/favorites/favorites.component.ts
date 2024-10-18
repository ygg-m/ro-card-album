import { CardListComponent } from '@/components/card-list/card-list.component';
import { CardComponent } from '@/components/card-list/card/card.component';
import { SearchParametersComponent } from '@/components/search-parameters/search-parameters.component';
import { SearchComponent } from '@/components/search/search.component';
import { SortComponent } from '@/components/sort/sort.component';
import card_data from '@/data/card_data.json';

import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { SearchService } from '@/services/search.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { IconComponent } from "../../components/icon/icon.component";

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [
    CommonModule,
    SearchComponent,
    CardListComponent,
    CardComponent,
    SortComponent,
    SearchParametersComponent,
    TooltipDirective,
    IconComponent
],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.scss',
})
export class FavoritesComponent implements OnInit, OnDestroy {
  cards = inject(CardsService);
  search = inject(SearchService);
  storage = inject(LocalStorageService);

  searchQuery: string = '';

  album: string[];
  showing_cards: string[];

  show: { [key: string]: boolean } = {
    tune: false,
    sort: false,
  };

  sort: string = 'default';

  toggle(option: string) {
    this.show[option] = !this.show[option];
    localStorage.setItem('favoriteShow', JSON.stringify(this.show));
  }

  private subscriptions: Subscription = new Subscription();

  ngOnInit() {
    this.searchQuery = localStorage.getItem('search_favorites') || '';
    this.show = JSON.parse(localStorage.getItem('favoriteShow')) || {
      tune: false,
      sort: false,
    };
    this.sort = localStorage.getItem('completeSort') || 'default';
    console.log(this.searchQuery);
    // -------------------------------
    // Album Subscription
    // -------------------------------
    this.subscriptions.add(
      this.cards.albumFavorites$.subscribe((album) => {
        this.album = album;

        this.showing_cards = localStorage.getItem('favorites_showing_cards')
          ? JSON.parse(localStorage.getItem('favorites_showing_cards'))
          : album;

        const query = this.searchQuery;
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
    this.searchQuery = value;
    localStorage.setItem('search_favorites', value);
  }

  makeSearch(result: string[]) {
    this.showing_cards = result;
    this.sortAlbum(this.sort);

    localStorage.setItem(
      'favorites_showing_cards',
      JSON.stringify(this.showing_cards),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  sortAlbum(option: string) {
    const sortedAlbum = [...this.album]; // Create a copy to avoid mutating the original array
    switch (option) {
      case 'id':
        localStorage.setItem(`favoritesSort`, 'id');
        const resultID = sortedAlbum.sort((a, b) => {
          const idA = parseInt(card_data[a].id);
          const idB = parseInt(card_data[b].id);
          return idA - idB;
        });
        this.showing_cards = this.search.search(this.searchQuery, resultID);

        break;

      case 'name':
        localStorage.setItem(`favoritesSort`, 'name');
        const resultName = sortedAlbum.sort((a, b) => {
          const nameA = card_data[a].name.toLowerCase();
          const nameB = card_data[b].name.toLowerCase();
          return nameA.localeCompare(nameB);
        });
        this.showing_cards = this.search.search(this.searchQuery, resultName);

        break;

      case 'dateAdded':
        localStorage.setItem(`favoritesSort`, 'dateAdded');
        const resultDate = sortedAlbum.sort((a, b) => {
          const dateA = new Date(card_data[a].dateAdded);
          const dateB = new Date(card_data[b].dateAdded);
          return dateA.getTime() - dateB.getTime();
        });
        this.showing_cards = this.search.search(this.searchQuery, resultDate);
        break;

      case 'default':
      default:
        localStorage.setItem(`favoritesSort`, 'default');
        this.showing_cards = this.search.search(this.searchQuery, this.album);
        break;
    }
  }
}
