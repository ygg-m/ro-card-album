import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-card-id',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card-id.component.html',
  styleUrl: './card-id.component.scss',
})
export class CardIdComponent {
  @Input() fontSize: number;
  @Input() id: string;
  @Input() titleStroke: number;
}
