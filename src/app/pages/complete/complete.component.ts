import { CardListComponent } from '@/components/card-list/card-list.component';
import { CardsService } from '@/services/cards.service';
import { Component, inject, OnInit } from '@angular/core';

@Component({
  selector: 'app-complete',
  standalone: true,
  imports: [CardListComponent],
  templateUrl: './complete.component.html',
  styleUrl: './complete.component.scss',
})
export class CompleteComponent implements OnInit {
  cards = inject(CardsService);

  all_cards: string[];

  ngOnInit() {
    this.all_cards = this.cards.album_complete;
  }
}
