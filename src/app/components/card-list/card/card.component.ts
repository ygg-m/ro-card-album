import { card_data } from '@/data/card_data';
import { CardDescriptionParserPipe } from '@/pipes/card-description-parser.pipe';
import { CardsService } from '@/services/new-cards.service';
import { SettingsService } from '@/services/settings.service';
import { CardDataItem } from '@/types/cardData';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';

@Component({
  selector: 'card-front',
  standalone: true,
  template: ``,
})
export class CardFront {}

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [
    NgOptimizedImage,
    CommonModule,
    CardFront,
    CardDescriptionParserPipe,
  ],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
})
export class CardComponent implements OnInit {
  @Input() id: string;
  data: CardDataItem;
  cards = inject(CardsService);
  setting = inject(SettingsService);
  url: string;
  favorited: boolean;
  flip: boolean = false;
  cardInfo: boolean = false;

  async ngOnInit(): Promise<void> {
    this.data = card_data[this.id];
    this.url = this.cards.getImageUrl(this.data.id);
    this.favorited = this.cards.isfavorite(this.data.id);
  }

  toggleFavorite() {
    this.cards.toggleFavorite(this.data.id);
    this.favorited = this.cards.isfavorite(this.data.id);
  }

  toggleFlip() {
    this.flip = !this.flip;
  }

  imgLoad() {
    setTimeout(() => {
      this.cardInfo = true;
    }, 200);
    this.toggleFlip();
  }
}
