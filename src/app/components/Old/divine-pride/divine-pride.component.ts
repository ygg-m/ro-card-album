import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'divine-pride-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <img
      src="https://www.google.com/s2/favicons?sz=64&domain_url=https://www.divine-pride.net/"
      alt="Divine Pride Icon"
      class="w-4 h-4"
    />
  `,
})
export class DivinePrideIcon {}

@Component({
  selector: 'app-divine-pride',
  standalone: true,
  imports: [CommonModule, DivinePrideIcon],
  templateUrl: './divine-pride.component.html',
  styleUrl: './divine-pride.component.css',
})
export class DivinePrideComponent {
  @Input() item?: string = '';
  @Input() monster?: string = '';
  class = 'flex gap-2 items-center px-4 bg-gradient w-fit';
}
