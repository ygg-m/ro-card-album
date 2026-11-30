import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BehaviorSubject, combineLatest, Observable, Subscription } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

import { TooltipDirective } from '@/directives/tooltip.directive';
import { SettingsService } from '@/services/settings.service';
import { IconComponent } from '../../icon/icon.component';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule, TooltipDirective, IconComponent],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent implements OnInit, OnDestroy {
  @Input() set currentPage(value: number) {
    this.currentPageSubject.next(value);
  }
  @Input() set itemsPerPage(value: number) {
    this.itemsPerPageSubject.next(value);
  }
  @Input() set totalItems(value: number) {
    this.totalItemsSubject.next(value);
  }
  @Input() set cardsShowing(value: number) {
    this.cardsShowingSubject.next(value);
  }
  @Input() set totalPages(value: number) {
    this.totalPagesSubject.next(value);
  }

  @Output() pageChange = new EventEmitter<string | number>();

  private currentPageSubject = new BehaviorSubject<number>(0);
  private itemsPerPageSubject = new BehaviorSubject<number>(25);
  private totalItemsSubject = new BehaviorSubject<number>(0);
  private cardsShowingSubject = new BehaviorSubject<number>(0);
  private totalPagesSubject = new BehaviorSubject<number>(1);

  pageInput$: Observable<number>;
  startItem$: Observable<number>;
  endItem$: Observable<number>;
  totalPages$: Observable<number>;
  totalItems$: Observable<number>;
  currentPage$: Observable<number>;

  private subscription: Subscription;

  constructor(private settingsService: SettingsService) {}

  ngOnInit(): void {
    this.initializeObservables();
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  private initializeObservables(): void {
    this.pageInput$ = this.currentPageSubject.pipe(
      map((page) => page + 1),
      distinctUntilChanged(),
    );

    this.startItem$ = combineLatest([
      this.currentPageSubject,
      this.itemsPerPageSubject,
    ]).pipe(
      map(([currentPage, itemsPerPage]) => currentPage * itemsPerPage + 1),
    );

    this.endItem$ = combineLatest([
      this.currentPageSubject,
      this.itemsPerPageSubject,
      this.cardsShowingSubject,
    ]).pipe(
      map(
        ([currentPage, itemsPerPage, cardsShowing]) =>
          currentPage * itemsPerPage + cardsShowing,
      ),
    );

    this.totalPages$ = this.totalPagesSubject.asObservable();
    this.totalItems$ = this.totalItemsSubject.asObservable();
    this.currentPage$ = this.currentPageSubject.asObservable();

    this.subscription = this.pageInput$.subscribe((pageInput) => {
      this.settingsService.setCardArray({ currentPage: pageInput - 1 });
    });
  }

  changePage(action: string | number): void {
    this.pageChange.emit(action);
  }

  onPageInputChange(pageInput: number): void {
    this.totalPages$
      .pipe(
        map((totalPages) => {
          let page = pageInput - 1;
          if (page < 0) {
            page = 0;
          } else if (page >= totalPages) {
            page = totalPages - 1;
          }
          return page;
        }),
      )
      .subscribe((page) => {
        this.pageChange.emit(page);
      });
  }
}
