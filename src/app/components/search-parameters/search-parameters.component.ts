import { SearchService } from '@/services/search.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { TagComponent } from './tag/tag.component';

@Component({
  selector: 'app-search-parameters',
  standalone: true,
  imports: [TagComponent, CommonModule],
  templateUrl: './search-parameters.component.html',
  styleUrl: './search-parameters.component.scss',
})
export class SearchParametersComponent implements OnInit, OnDestroy {
  search = inject(SearchService);

  @Output() searchEmitter = new EventEmitter<string[]>();
  @Input() album: string[];
  @Input() searchQuery: string;

  includeOptions: string[] = [];
  private subscription: Subscription;

  ngOnInit() {
    this.subscription = this.search.include$.subscribe((include) => {
      this.includeOptions = Object.keys(include);
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  onToggle() {
    this.makeSearch();
  }

  makeSearch() {
    const value = this.searchQuery;
    const result = this.search.search(value, this.album);
    this.searchEmitter.emit(result);
  }
}
