import { CardsService } from '@/services/cards.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { CardSmComponent } from '../card-sm/card-sm.component';
import { CardComponent } from '../card/card.component';

@Component({
  selector: 'app-cards',
  standalone: true,
  imports: [CommonModule, CardComponent, CardSmComponent],
  templateUrl: './cards.component.html',
  styleUrl: './cards.component.css',
})
export class CardsComponent implements OnInit, OnChanges {
  @Input() zoomLevel: number = 0;
  radius: string = '0 0 16px 16px';
  loadIndex = 0;

  cards = inject(CardsService);

  ngOnInit(): void {
    this.calcRadius();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('zoomLevel' in changes) this.calcRadius();
  }

  calcRadius() {
    const bottomRadius = ((this.zoomLevel / 0.85) * (16 / 50)).toString();
    const topRadius = (((this.zoomLevel / 0.85) * (16 / 50)) / 2).toString();
    this.radius = `${topRadius}px ${topRadius}px ${bottomRadius}px ${bottomRadius}px`;
  }

  loadMoreImages() {
    this.cards.loadMoreImages();
    this.loadIndex = 0;
  }

  selectCard(index: number) {
    this.cards.current_index = index;
    this.cards.card_showcase = true;
  }
}
