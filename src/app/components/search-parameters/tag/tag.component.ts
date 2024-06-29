import { SearchService } from '@/services/search.service';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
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
  @Output() toggleEmitter = new EventEmitter<string[]>();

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
    
    this.toggleEmitter.emit();
  }
}
