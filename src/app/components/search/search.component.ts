import { CardsService } from '@/services/cards.service';
import { SearchService } from '@/services/search.service';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './search.component.html',
})
export class SearchComponent {
  cards = inject(CardsService);
  search = inject(SearchService);
  private fb = inject(FormBuilder);
  includeDescription: boolean = false;

  form = this.fb.nonNullable.group({
    search: ['', Validators.required],
  });

  makeSearch() {
    const value = this.form.value.search;
    if (value)
      this.cards.card_list = this.search.search(value, this.includeDescription);
    else this.cards.getRandomCards();
  }
}
