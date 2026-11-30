import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardsService } from '@/services/cards.service';
import { SearchService } from '@/services/search.service';
import { SettingsService } from '@/services/settings.service';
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
  styleUrls: ['./card-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardListComponent implements OnInit, OnDestroy {
  @Input() set cardIds(ids: string[]) {
    this.cardIdListSubject.next(ids);
  }

  private destroy$ = new Subject<void>();
  private cardIdListSubject = new BehaviorSubject<string[]>([]);

  cardIdList$: Observable<string[]>;
  currentPage$: Observable<number>;
  itemsPerPage$: Observable<number>;
  totalItems$: Observable<number>;
  cardsShowing$: Observable<number>;
  totalPages$: Observable<number>;
  cardsToDisplay$: Observable<string[]>;

  private settingsService = inject(SettingsService);
  private searchService = inject(SearchService);
  public cardsService = inject(CardsService);

  ngOnInit(): void {
    this.initializeObservables();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeObservables(): void {
    this.cardIdList$ = this.cardIdListSubject.asObservable();
    this.currentPage$ = this.settingsService.cardArray$.pipe(
      map((cardArray) => cardArray['currentPage']),
    );
    this.itemsPerPage$ = this.settingsService.cardArray$.pipe(
      map((cardArray) => cardArray['itemsPerPage']),
    );
    this.totalItems$ = this.cardIdList$.pipe(map((list) => list.length));

    this.cardsToDisplay$ = combineLatest([
      this.cardIdList$,
      this.currentPage$,
      this.itemsPerPage$,
    ]).pipe(
      map(([cardIdList, currentPage, itemsPerPage]) => {
        const startIndex = currentPage * itemsPerPage;
        return cardIdList.slice(startIndex, startIndex + itemsPerPage);
      }),
    );

    this.cardsShowing$ = this.cardsToDisplay$.pipe(
      map((cards) => cards.length),
    );

    this.totalPages$ = combineLatest([
      this.totalItems$,
      this.itemsPerPage$,
    ]).pipe(
      map(([totalItems, itemsPerPage]) => Math.ceil(totalItems / itemsPerPage)),
    );
  }

  changePage(num: string | number): void {
    this.currentPage$
      .pipe(
        switchMap((currentPage) => {
          let newPage = currentPage;
          if (typeof num === 'number') {
            newPage = num;
          } else {
            switch (num) {
              case 'next':
                newPage++;
                break;
              case 'prev':
                newPage--;
                break;
              case 'first':
                newPage = 0;
                break;
              case 'last':
                return this.totalPages$.pipe(
                  map((totalPages) => totalPages - 1),
                );
            }
          }
          return this.totalPages$.pipe(
            map((totalPages) => {
              if (newPage >= totalPages) newPage = totalPages - 1;
              if (newPage < 0) newPage = 0;
              return newPage;
            }),
          );
        }),
      )
      .subscribe((newPage) => {
        this.settingsService.setCardArray({ currentPage: newPage });
      });
  }

  changeNumPerPage(num: number): void {
    this.settingsService.setCardArray({ itemsPerPage: num });
  }
}
