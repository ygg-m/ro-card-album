import { CardsService } from '@/services/cards.service';
import { SearchService } from '@/services/search.service';
import { Component, inject, Input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent {
  @Input() currentTab: number = 0;
  cards = inject(CardsService);
  search = inject(SearchService);
  private fb = inject(FormBuilder);
  includeDescription: boolean = false;

  form = this.fb.nonNullable.group({
    search: ['', Validators.required],
  });

  makeSearch() {
    const value = this.form.value.search;
    const album = this.getCurrentAlbum();

    this.cards.album_show$.next(this.search.search(value, album));
  }

  getCurrentAlbum() {
    switch (this.currentTab) {
      case 0:
        return this.cards.album_complete;
      case 1:
        return this.cards.album_favorite;
      case 2:
        return this.cards.album_random;
      default:
        return this.cards.album_complete;
    }
  }
}
