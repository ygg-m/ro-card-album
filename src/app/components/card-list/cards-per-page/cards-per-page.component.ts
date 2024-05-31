import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';

@Component({
  selector: 'app-cards-per-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cards-per-page.component.html',
})
export class CardsPerPageComponent {
  @Input() pages_array: number[];
  @Input() album_show: string[];
  setting = inject(SettingsService);

  @Output() changeNumPerPageEvent = new EventEmitter<string | number>();

  changeNumPerPage(opt: string | number) {
    this.changeNumPerPageEvent.emit(opt);
  }
}
