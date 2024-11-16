import { IconComponent } from '@/components/icon/icon.component';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-buttons',
  standalone: true,
  imports: [CommonModule, TooltipDirective, IconComponent],
  templateUrl: './buttons.component.html',
  styleUrl: './buttons.component.scss',
})
export class ButtonsComponent {
  @Input() data: CardDataItem;
  @Input() favorited: boolean;
  @Output() toggleFavorite = new EventEmitter<void>();

  readonly divinePrideUrl = 'https://www.divine-pride.net/database/item/';

  constructor() {}

  onToggleFavorite(): void {
    this.toggleFavorite.emit();
  }
}
