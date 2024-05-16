import { RandomCardsService } from '@/services/random-cards.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from '@angular/core';

@Component({
  selector: 'app-cards',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cards.component.html',
  styleUrl: './cards.component.css',
})
export class CardsComponent implements OnInit, OnChanges {
  @Input() zoomLevel: number = 0;
  radius: number = 16;
  cards = inject(RandomCardsService);

  ngOnInit(): void {
    this.calcRadius();
    this.cards.loadCards();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('zoomLevel' in changes) this.calcRadius();
  }

  calcRadius() {
    this.radius = (this.zoomLevel / 0.98) * (16 / 50);
  }
}
