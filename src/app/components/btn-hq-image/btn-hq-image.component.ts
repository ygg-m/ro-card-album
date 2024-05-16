import { RandomCardsService } from '@/services/random-cards.service';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-btn-hq-image',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './btn-hq-image.component.html',
})
export class BtnHqImageComponent {
  cards = inject(RandomCardsService);
}
