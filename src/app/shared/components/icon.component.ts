import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="material-symbols-outlined"
      [ngStyle]="{
        'font-size.rem': size
      }"
    >
      {{ id }}
    </span>
  `,
  styles: [
    `
      * {
        font-size: inherit;
      }
    `,
  ],
})
export class IconComponent {
  @Input() id: string;
  @Input() size: number;
  @Input() style: 'outlined' | 'fill';
}
