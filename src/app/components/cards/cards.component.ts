import { RandomCardsService } from '@/services/random-cards.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';

@Component({
  selector: 'app-cards',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cards.component.html',
})
export class CardsComponent {
  @Input() zoomLevel: number = 0;
  cards = inject(RandomCardsService);

  ngOnInit(): void {
    this.cards.getRandomCards();
  }
}
