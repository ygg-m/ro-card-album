import { TooltipDirective } from '@/directives/tooltip.directive';
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-info-suffix-prefix',
  standalone: true,
  imports: [TooltipDirective, CommonModule],
  templateUrl: './info-suffix-prefix.component.html',
  styleUrl: './info-suffix-prefix.component.scss',
})
export class InfoSuffixPrefixComponent {
  @Input() equip: string;
  @Input() suffix: string;
  @Input() prefix: string;
}
