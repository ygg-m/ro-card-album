import { CardsService } from '@/services/cards.service';
import { CardDataItem } from '@/types/cardData';
import { Monster } from '@/types/monsterData';
import { CommonModule } from '@angular/common';
import { Component, HostListener, inject, Input, OnInit } from '@angular/core';
import { BtnHqImageComponent } from '../btn-hq-image/btn-hq-image.component';
import { BtnSqrComponent } from '../btn-sqr/btn-sqr.component';
import { DivinePrideComponent } from '../divine-pride/divine-pride.component';
import { MonsterInfo } from './monster-info/monster-info.component';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [
    BtnHqImageComponent,
    CommonModule,
    DivinePrideComponent,
    MonsterInfo,
    BtnSqrComponent,
  ],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css',
})
export class CardComponent {
  @Input() data: CardDataItem;
  cards = inject(CardsService);
  imageUrl = '';
  cardInfo!: CardDataItem;
  monster_list: Monster[] = this.cards.getMonsterListInfo();
  main_monster: Monster = this.monster_list[0];

  getImageUrl() {
    return `${this.cards.path}${
      this.data.id
    }.${this.cards.getImageExtension()}`;
  }

  toggleHQImage() {
    this.cards.toggleHQImages();
  }

  closeCardInfo() {
    this.cards.closeCardInfo();
  }

  increaseIndex() {
    this.cards.increaseIndex();
    this.updateMonster();
  }

  decreaseIndex() {
    this.cards.decreaseIndex();
    this.updateMonster();
  }

  updateMonster() {
    this.monster_list = this.cards.getMonsterListInfo();
    this.main_monster = this.monster_list[0];
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    const key = event.key;
    if (key == 'ArrowLeft') this.decreaseIndex();
    if (key == 'ArrowRight') this.increaseIndex();
    if (key == 'Escape') this.closeCardInfo();
  }
}
