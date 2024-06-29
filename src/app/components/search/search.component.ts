import { CardsService } from '@/services/cards.service';
import { SearchService } from '@/services/search.service';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { TagComponent } from '../search-parameters/tag/tag.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [ReactiveFormsModule, TagComponent],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent implements OnInit, AfterViewInit {
  @Input() album: string[];
  @Output() searchEmitter = new EventEmitter<string[]>();
  @Output() querryEmitter = new EventEmitter<string>();
  @Input() searchQuerry: string;
  @ViewChild('searchInput') searchInput: ElementRef;

  cards = inject(CardsService);
  search = inject(SearchService);
  renderer = inject(Renderer2);

  private fb = inject(FormBuilder);
  includeDescription: boolean = false;

  form = this.fb.nonNullable.group({
    search: ['', Validators.required],
  });

  ngOnInit(): void {
    this.form = this.fb.group({
      search: [this.searchQuerry || ''],
    });

    this.makeSearch();

    this.form
      .get('search')
      .valueChanges.pipe(debounceTime(50), distinctUntilChanged())
      .subscribe((value) => {
        localStorage.setItem(this.searchQuerry, value);
        this.querryEmitter.emit(value);
        this.makeSearch();
      });
  }

  ngAfterViewInit() {
    this.focusSearchInput();
  }

  focusSearchInput() {
    setTimeout(() => {
      this.searchInput.nativeElement.focus();
    }, 0);
  }

  makeSearch() {
    const value = this.form.value.search;
    const result = this.search.search(value, this.album);

    this.searchEmitter.emit(result);
  }
}
