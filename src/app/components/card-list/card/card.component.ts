import { card_data } from '@/data/card_data';
import { CardsService } from '@/services/new-cards.service';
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
  @Input() id: string;
  data: CardDataItem;
  cards = inject(CardsService);
  url: string;
  favorited: boolean;

  ngOnInit(): void {
    this.data = card_data[this.id];
    this.url = this.cards.getImageUrl(this.data.id);
    this.favorited = this.cards.isfavorite(this.data.id);
  }

  toggleFavorite() {
    this.cards.toggleFavorite(this.data.id);
    this.favorited = this.cards.isfavorite(this.data.id);
  }
}
