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
  search = inject(SearchService);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    search: ['', Validators.required],
  });

  onSubmit() {
    const value = this.form.value.search;
    if (value) this.search.searchById(value);
  }
}
