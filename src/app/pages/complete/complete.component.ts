import { CardListComponent } from '@/components/card-list/card-list.component';
import { SearchParametersComponent } from '@/components/search-parameters/search-parameters.component';
import { SearchComponent } from '@/components/search/search.component';
import { SortComponent } from '@/components/sort/sort.component';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { card_data } from '@/pages/data/card_data';
import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { NavigationService } from '@/services/navigation.service';
import { SearchService } from '@/services/search.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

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
  navigationService = inject(NavigationService);
  router = inject(Router);

  searchQuerry: string;

  album: string[];
  showing_cards: string[];

  show: { [key: string]: boolean } = {
    tune: false,
    sort: false,
  };

  sort: string = 'default';

  toggle(option: string) {
    this.show[option] = !this.show[option];
    localStorage.setItem('completeShow', JSON.stringify(this.show));
  }

  ngOnInit() {
    this.navigationService.setLastPage(this.router.url);

    this.album = this.cards.album['complete'];
    this.searchQuerry = localStorage.getItem('search_complete') || '';
    this.show = JSON.parse(localStorage.getItem('completeShow')) || {
      tune: false,
      sort: false,
    };
    this.sort = localStorage.getItem('completeSort') || 'default';
  }

  saveQuerry(value: string) {
    this.searchQuerry = value;
    localStorage.setItem('search_complete', value);
  }

  makeSearch(result: string[]) {
    this.showing_cards = result;
    this.sortAlbum(this.sort);

    localStorage.setItem(
      'complete_showing_cards',
      JSON.stringify(this.showing_cards),
    );
  }

  sortAlbum(option: string) {
    const sortedAlbum = [...this.album];
    switch (option) {
      case 'id':
        localStorage.setItem(`completeSort`, 'id');
        const resultID = sortedAlbum.sort((a, b) => {
          const idA = parseInt(card_data[a].id);
          const idB = parseInt(card_data[b].id);
          return idA - idB;
        });
        this.showing_cards = this.search.search(this.searchQuerry, resultID);
        localStorage.setItem(
          'complete_showing_cards',
          JSON.stringify(this.showing_cards),
        );
        break;

      case 'name':
        localStorage.setItem(`completeSort`, 'name');
        const resultName = sortedAlbum.sort((a, b) => {
          const nameA = card_data[a].name.toLowerCase();
          const nameB = card_data[b].name.toLowerCase();
          return nameA.localeCompare(nameB);
        });
        this.showing_cards = this.search.search(this.searchQuerry, resultName);
        localStorage.setItem(
          'complete_showing_cards',
          JSON.stringify(this.showing_cards),
        );
        break;

      case 'dateAdded':
        localStorage.setItem(`completeSort`, 'dateAdded');
        const resultDate = sortedAlbum.sort((a, b) => {
          const dateA = new Date(card_data[a].dateAdded);
          const dateB = new Date(card_data[b].dateAdded);
          return dateA.getTime() - dateB.getTime();
        });
        this.showing_cards = this.search.search(this.searchQuerry, resultDate);
        localStorage.setItem(
          'complete_showing_cards',
          JSON.stringify(this.showing_cards),
        );
        break;

      case 'default':
      default:
        localStorage.setItem(`completeSort`, 'default');
        this.showing_cards = this.search.search(this.searchQuerry, this.album);
        localStorage.setItem(
          'complete_showing_cards',
          JSON.stringify(this.showing_cards),
        );
        break;
    }
  }
}
