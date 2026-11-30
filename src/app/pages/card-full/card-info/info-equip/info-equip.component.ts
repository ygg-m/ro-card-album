import { TooltipDirective } from '@/directives/tooltip.directive';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-info-equip',
  standalone: true,
  imports: [TooltipDirective],
  templateUrl: './info-equip.component.html',
  styleUrl: './info-equip.component.scss',
})
export class InfoEquipComponent {
  @Input() equip: string;
}
