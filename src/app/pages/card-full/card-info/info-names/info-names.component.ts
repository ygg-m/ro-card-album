import { TooltipDirective } from '@/directives/tooltip.directive';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-info-names',
  standalone: true,
  imports: [TooltipDirective],
  templateUrl: './info-names.component.html',
  styleUrl: './info-names.component.scss',
})
export class InfoNamesComponent {
  @Input() name: string;
  @Input() resName: string;
  @Input() aegisName: string;
}
