import { CardsService } from '@/services/cards.service';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CardComponent } from './card/card.component';

@Component({
  selector: 'app-card-list',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './card-list.component.html',
  styleUrl: './card-list.component.css',
})
export class CardListComponent {
  cards = inject(CardsService);
}
