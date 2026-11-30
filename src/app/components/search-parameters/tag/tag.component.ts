import { SearchService } from '@/services/search.service';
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

@Component({
  selector: 'app-tag',
  standalone: true,
  imports: [],
  templateUrl: './tag.component.html',
  styleUrl: './tag.component.scss',
})
export class TagComponent implements OnInit, OnDestroy {
  @Input() label: string;
  @Input() var: string;
  @Output() toggleEmitter = new EventEmitter<void>();

  search = inject(SearchService);
  active: boolean = false;
  private subscription: Subscription;

  ngOnInit(): void {
    this.subscription = this.search.include$.subscribe((include) => {
      this.active = include[this.var];
    });
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  toggle() {
    this.search.toggle(this.var);
    this.toggleEmitter.emit();
  }
}
