import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  inject,
  Input,
  Output,
} from '@angular/core';

@Component({
  selector: 'app-cards-per-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cards-per-page.component.html',
  styleUrl: './cards-per-page.component.scss',
})
export class CardsPerPageComponent {
  @Output() selectedValueChange = new EventEmitter<number>();
  @Input() invert: boolean;
  setting = inject(SettingsService);
  open: boolean = false;

  elementRef = inject(ElementRef);

  select(opt: number) {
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

  matchItemsPerPage(num: number) {
    return this.setting.cardArray['itemsPerPage'] === num;
  }

  currentItemsPerPage() {
    return this.setting.cardArray['itemsPerPage'];
  }
}
