import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

import { CardListComponent } from '@/components/card-list/card-list.component';
import { CardComponent } from '@/components/card-list/card/card.component';
import { IconComponent } from '@/components/icon/icon.component';
import { SearchParametersComponent } from '@/components/search-parameters/search-parameters.component';
import { SearchComponent } from '@/components/search/search.component';
import { SortComponent } from '@/components/sort/sort.component';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { NavigationService } from '@/services/navigation.service';
import { SearchService } from '@/services/search.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [
    CommonModule,
    CardListComponent,
    CardComponent,
    SearchComponent,
    SortComponent,
    SearchParametersComponent,
    TooltipDirective,
    IconComponent,
  ],
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.scss'],
})
export class FavoritesComponent implements OnInit, OnDestroy {
  private destroy$ = new BehaviorSubject<boolean>(false);

  searchQuery$: BehaviorSubject<string>;
  album$: Observable<string[]>;
  showingCards$: Observable<string[]>;
  show$: BehaviorSubject<{ [key: string]: boolean }>;
  sort$: BehaviorSubject<string>;

  constructor(
    private cardsService: CardsService,
    private searchService: SearchService,
    private storageService: LocalStorageService,
    private navigationService: NavigationService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.navigationService.setLastPage(this.router.url);

    this.initializeObservables();
  }

  ngOnDestroy() {
    this.destroy$.next(true);
    this.destroy$.complete();
  }

  private initializeObservables() {
    this.album$ = this.cardsService.album$.pipe(
      map((album) => album['favorites']),
    );

    this.searchQuery$ = new BehaviorSubject<string>(
      this.storageService.getItem('search_favorites') || '',
    );

    this.show$ = new BehaviorSubject<{ [key: string]: boolean }>(
      JSON.parse(
        this.storageService.getItem('favoriteShow') ||
          '{"tune":false,"sort":false}',
      ),
    );

    this.sort$ = new BehaviorSubject<string>(
      this.storageService.getItem('favoritesSort') || 'default',
    );

    this.showingCards$ = combineLatest([
      this.album$,
      this.searchQuery$,
      this.sort$,
    ]).pipe(
      map(([album, query, sort]) => {
        const searchResults = this.searchService.search(query, album);
        return this.cardsService.sortCards(searchResults, sort);
      }),
    );

    this.showingCards$.pipe(takeUntil(this.destroy$)).subscribe((cards) => {
      this.storageService.setItem(
        'favorites_showing_cards',
        JSON.stringify(cards),
      );
    });
  }

  toggle(option: string) {
    const currentShow = this.show$.value;
    const newShow = { ...currentShow, [option]: !currentShow[option] };
    this.storageService.setItem('favoriteShow', JSON.stringify(newShow));
    this.show$.next(newShow);
  }

  saveQuery(value: string) {
    this.storageService.setItem('search_favorites', value);
    this.searchQuery$.next(value);
  }

  sortAlbum(option: string) {
    this.storageService.setItem('favoritesSort', option);
    this.sort$.next(option);
  }
}
