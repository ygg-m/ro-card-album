import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

import { CardListComponent } from '@/components/card-list/card-list.component';
import { SearchParametersComponent } from '@/components/search-parameters/search-parameters.component';
import { SearchComponent } from '@/components/search/search.component';
import { SortComponent } from '@/components/sort/sort.component';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDescriptionParserPipe } from '@/pipes/card-description-parser.pipe';
import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { NavigationService } from '@/services/navigation.service';
import { SearchService } from '@/services/search.service';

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
    CardDescriptionParserPipe,
  ],
  templateUrl: './complete.component.html',
  styleUrls: ['./complete.component.scss'],
})
export class CompleteComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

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
  ) {
    // Initialize BehaviorSubjects
    this.searchQuery$ = new BehaviorSubject<string>(
      this.storageService.getItem('search_complete') || '',
    );

    this.show$ = new BehaviorSubject<{ [key: string]: boolean }>(
      JSON.parse(
        this.storageService.getItem('completeShow') ||
          '{"tune":false,"sort":false}',
      ),
    );

    this.sort$ = new BehaviorSubject<string>(
      this.storageService.getItem('completeSort') || 'default',
    );
  }

  ngOnInit() {
    this.navigationService.setLastPage(this.router.url);
    this.initializeObservables();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeObservables() {
    // Use the album$ observable from CardsService
    this.album$ = this.cardsService.album$.pipe(
      takeUntil(this.destroy$),
      map((album) => album.complete),
    );

    // Set up showingCards$ based on album$ and sort$
    this.showingCards$ = this.album$.pipe(
      takeUntil(this.destroy$),
      map((cards) => {
        const sortOption = this.sort$.value;
        return sortOption === 'default'
          ? cards
          : this.cardsService.sortCards(cards, sortOption);
      }),
    );
  }

  toggle(option: string) {
    const currentShow = this.show$.value;
    const newShow = { ...currentShow, [option]: !currentShow[option] };
    this.storageService.setItem('completeShow', JSON.stringify(newShow));
    this.show$.next(newShow);
  }

  saveQuery(value: string) {
    this.storageService.setItem('search_complete', value);
    this.searchQuery$.next(value);
  }

  sortAlbum(option: string) {
    this.storageService.setItem('completeSort', option);
    this.sort$.next(option);
  }
}
