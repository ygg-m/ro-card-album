import { CardsService } from '@/services/cards.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-btn-hq-image',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './btn-hq-image.component.html',
})
export class BtnHqImageComponent implements OnInit {
  cards = inject(CardsService);
  class =
    'p-1 pl-2 pr-4 rounded-lg border-2 flex items-center justify-center gap-2 duration-200';
  hqImages = false;

  ngOnInit(): void {
    this.hqImages = this.cards.hqImages;
  }

  toggleHQCardImage() {
    this.cards.toggleHQImages();
    this.hqImages = !this.hqImages;
  }
}
