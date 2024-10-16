import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, ViewEncapsulation } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-card-info',
  standalone: true,
  imports: [CommonModule, TooltipDirective],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './card-info.component.html',
  styleUrl: './card-info.component.scss',
})
export class CardInfoComponent {
  @Input() width: number;
  @Input() height: number;
  @Input() radius: number;
  @Input() data: CardDataItem;
  @Input() flex: string;
  sanitizer = inject(DomSanitizer);

  getDescriptionHTML(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.data.htmlDescription);
  }

  
}
