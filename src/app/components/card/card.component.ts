import { CardsService } from '@/services/cards.service';
import { Component, inject, OnInit } from '@angular/core';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
})
export class CardComponent implements OnInit {
  cards = inject(CardsService);
  imageUrl = '';

  ngOnInit(): void {
    this.getImageUrl();
  }

  getImageUrl() {
    this.imageUrl =
      this.cards.path +
      this.cards.cardSelected +
      '.' +
      this.cards.getImageExtension();
    console.log(this.imageUrl);
  }

  closeCardInfo() {
    this.cards.closeCardInfo();
  }
}
