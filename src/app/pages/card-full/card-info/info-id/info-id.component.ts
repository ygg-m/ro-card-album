import { TooltipDirective } from '@/directives/tooltip.directive';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-info-id',
  standalone: true,
  imports: [TooltipDirective],
  templateUrl: './info-id.component.html',
  styleUrl: './info-id.component.scss',
})
export class InfoIdComponent {
  @Input() id: string;
}
