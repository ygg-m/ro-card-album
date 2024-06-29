import { SearchService } from '@/services/search.service';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TagComponent } from './tag/tag.component';

@Component({
  selector: 'app-search-parameters',
  standalone: true,
  imports: [TagComponent],
  templateUrl: './search-parameters.component.html',
  styleUrl: './search-parameters.component.scss',
})
export class SearchParametersComponent {
  search = inject(SearchService);

  @Output() searchEmitter = new EventEmitter<string[]>();
  @Input() album: string[];
  @Input() searchQuerry: string;

  toggle(opt: string) {
    this.search.toggle(opt);
    this.makeSearch();
  }

  makeSearch() {
    const value = this.searchQuerry;
    const result = this.search.search(value, this.album);

    this.searchEmitter.emit(result);
  }
}
