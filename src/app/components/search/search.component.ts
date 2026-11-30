import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  map,
  takeUntil,
} from 'rxjs/operators';

import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { SearchService } from '@/services/search.service';
import { TagComponent } from '../search-parameters/tag/tag.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [ReactiveFormsModule, TagComponent, CommonModule],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() set initial(value: string) {
    this.searchQuery$.next(value || '');
  }
  @Output() queryChange = new EventEmitter<string>();
  @ViewChild('searchInput') searchInput: ElementRef;

  private destroy$ = new BehaviorSubject<boolean>(false);
  private searchQuery$ = new BehaviorSubject<string>('');

  form = this.fb.group({
    search: ['', Validators.required],
  });

  constructor(
    private fb: FormBuilder,
    private cardsService: CardsService,
    private searchService: SearchService,
    private storageService: LocalStorageService,
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.setupSearchSubscription();
  }

  ngAfterViewInit() {
    this.focusSearchInput();
  }

  ngOnDestroy() {
    this.destroy$.next(true);
    this.destroy$.complete();
  }

  private initializeForm(): void {
    this.searchQuery$.pipe(takeUntil(this.destroy$)).subscribe((query) => {
      this.form.patchValue({ search: query }, { emitEvent: false });
    });
  }

  private setupSearchSubscription(): void {
    this.form
      .get('search')
      .valueChanges.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$),
      )
      .subscribe((value) => {
        const searchValue = value || '';
        this.storageService.setItem('search_complete', searchValue);
        this.searchQuery$.next(searchValue);
        this.queryChange.emit(searchValue);
      });
  }

  private focusSearchInput(): void {
    setTimeout(() => {
      this.searchInput.nativeElement.focus();
    }, 0);
  }
}
