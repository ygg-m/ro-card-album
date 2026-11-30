import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  inject,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-cards-per-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cards-per-page.component.html',
  styleUrls: ['./cards-per-page.component.scss'],
})
export class CardsPerPageComponent implements OnInit, OnDestroy {
  @Output() selectedValueChange = new EventEmitter<number>();
  @Input() invert: boolean;

  private settingsService = inject(SettingsService);
  private elementRef = inject(ElementRef);

  itemsPerPage$: Observable<number>;
  open: boolean = false;
  private subscription: Subscription;

  ngOnInit() {
    this.itemsPerPage$ = this.settingsService.cardArray$.pipe(
      map((cardArray) => cardArray['itemsPerPage']),
    );
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  select(opt: number) {
    this.settingsService.setCardArray({ currentPage: opt });
    this.selectedValueChange.emit(opt);
    this.open = false;
  }

  toggleMenu() {
    this.open = !this.open;
  }

  @HostListener('document:click', ['$event'])
  onClickOutside(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.open = false;
    }
  }

  options: number[] = [5, 10, 15, 25, 50, 75, 100];
}
