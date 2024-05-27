import { CardsService } from '@/services/cards.service';
import { CardDataItem } from '@/types/cardData';
import { Component, inject, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
})
export class CardComponent implements OnInit {
  @Input() index: number;
  data: CardDataItem;
  cards = inject(CardsService);
  url: string;
  favorited: boolean;

  ngOnInit(): void {
    this.data = this.cards.card_list[this.index];
    this.url = this.cards.getImageUrl(this.data.id);
    this.favorited = this.cards.isfavorite(this.data.id);
  }

  toggleFavorite() {
    this.cards.toggleFavorite(this.data.id);
    this.favorited = this.cards.isfavorite(this.data.id);
  }
}
