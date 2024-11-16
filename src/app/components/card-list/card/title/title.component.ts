import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-title',
  standalone: true,
  imports: [CommonModule, TooltipDirective],
  templateUrl: './title.component.html',
  styleUrl: './title.component.scss',
})
export class TitleComponent {
  @Input() data: CardDataItem;
  @Input() show: 'front' | 'back';

  formatName(name: string): string {
    return name.replace('Card', '').replace('カード', '').replace('카드', '');
  }
}
