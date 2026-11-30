import { CardsService } from '@/services/cards.service';
import { CardDataItem } from '@/types/cardData';
import { Monster } from '@/types/monsterData';
import { CommonModule } from '@angular/common';
import { Component, HostListener, inject, Input } from '@angular/core';
import { BtnHqImageComponent } from '../btn-hq-image/btn-hq-image.component';
import { BtnSqrComponent } from '../btn-sqr/btn-sqr.component';
import { DivinePrideComponent } from '../divine-pride/divine-pride.component';
import { CardInfoComponent } from './card-info/card-info.component';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [
    BtnHqImageComponent,
    CommonModule,
    DivinePrideComponent,
    BtnSqrComponent,
    CardInfoComponent,
  ],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
})
export class CardComponent {
  @Input() data: CardDataItem;
  cards = inject(CardsService);
  imageUrl = '';
  monster_list: Monster[] = this.cards.getMonsterListInfo();
  main_monster: Monster = this.monster_list[0];
  card_back: string = '../../assets/icons/card_back.png';
  cardIsFlipped: boolean = false;

  constructor() {}

  getImageUrl() {
    return `${this.cards.path}${
      this.data.id
    }.${this.cards.getImageExtension()}`;
  }

  toggleHQImage() {
    this.cards.toggleHQImages();
  }

  closeCardInfo() {
    this.cards.card_showcase = false;
  }

  increaseIndex() {
    this.cards.increaseIndex();
    this.updateMonster();
    if (this.cardIsFlipped) this.flipCard();
  }

  decreaseIndex() {
    this.cards.decreaseIndex();
    this.updateMonster();
    if (this.cardIsFlipped) this.flipCard();
  }

  updateMonster() {
    this.monster_list = this.cards.getMonsterListInfo();
    this.main_monster = this.monster_list[0];
  }

  flipCard() {
    this.cardIsFlipped = !this.cardIsFlipped;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    const key = event.key;
    if (key == 'ArrowLeft') this.decreaseIndex();
    if (key == 'ArrowRight') this.increaseIndex();
    if (key == 'Escape') this.closeCardInfo();
  }
}
