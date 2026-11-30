import { TooltipDirective } from '@/directives/tooltip.directive';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-info-date-added',
  standalone: true,
  imports: [TooltipDirective],
  templateUrl: './info-date-added.component.html',
  styleUrl: './info-date-added.component.scss',
})
export class InfoDateAddedComponent {
  @Input() date: string;
}
