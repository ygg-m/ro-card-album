import { TooltipDirective } from '@/directives/tooltip.directive';
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-info-type',
  standalone: true,
  imports: [CommonModule, TooltipDirective],
  templateUrl: './info-type.component.html',
  styleUrl: './info-type.component.scss',
})
export class InfoTypeComponent {
  @Input() type: string;
}
