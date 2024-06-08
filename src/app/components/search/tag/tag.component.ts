import { SearchService } from '@/services/search.service';
import {
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'app-tag',
  standalone: true,
  imports: [],
  templateUrl: './tag.component.html',
  styleUrl: './tag.component.scss',
})
export class TagComponent implements OnChanges, OnInit {
  @Input() label: string;
  @Input() var: string;
  @Input() value: boolean;
  search = inject(SearchService);
  active: boolean;

  ngOnInit(): void {
    this.active = this.search.include[this.var];
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('value' in changes) {
      this.active = this.search.include[this.var];
    }
  }

  toggle() {
    this.search.toggle(this.var);
    this.active = this.search.include[this.var];
  }
}
