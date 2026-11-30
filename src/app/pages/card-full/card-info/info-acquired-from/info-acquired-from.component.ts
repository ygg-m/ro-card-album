import { TooltipDirective } from '@/directives/tooltip.directive';
import { CommonModule } from '@angular/common';
import { Component, input, Input } from '@angular/core';

@Component({
  selector: 'app-info-acquired-from',
  standalone: true,
  imports: [TooltipDirective, CommonModule],
  templateUrl: './info-acquired-from.component.html',
  styleUrl: './info-acquired-from.component.scss',
})
export class InfoAcquiredFromComponent {
  @Input() list: any[];
}
