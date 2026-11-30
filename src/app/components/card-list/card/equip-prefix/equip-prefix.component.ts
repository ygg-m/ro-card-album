import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-equip-prefix',
  standalone: true,
  imports: [CommonModule, TooltipDirective],
  templateUrl: './equip-prefix.component.html',
  styleUrl: './equip-prefix.component.scss',
})
export class EquipPrefixComponent {
  @Input() data: CardDataItem;
}
