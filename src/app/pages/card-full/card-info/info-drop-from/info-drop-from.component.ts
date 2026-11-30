import { TooltipDirective } from '@/directives/tooltip.directive';
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-info-drop-from',
  standalone: true,
  imports: [TooltipDirective, CommonModule],
  templateUrl: './info-drop-from.component.html',
  styleUrl: './info-drop-from.component.scss',
})
export class InfoDropFromComponent {
  @Input() list: any[];
}
