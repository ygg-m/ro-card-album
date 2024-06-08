import { CardsService } from '@/services/cards.service';
import { SearchService } from '@/services/search.service';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { TagComponent } from './tag/tag.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [ReactiveFormsModule, TagComponent],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent implements OnInit {
  @Input() album: string[];
  @Output() searchEmitter = new EventEmitter<string[]>();
  @Output() querryEmitter = new EventEmitter<string>();
  @Input() searchQuerry: string;

  cards = inject(CardsService);
  search = inject(SearchService);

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

  makeSearch() {
    const value = this.form.value.search;
    const result = this.search.search(value, this.album);

    this.searchEmitter.emit(result);
  }
}
