import { BtnHqImageComponent } from '@/components/btn-hq-image/btn-hq-image.component';
import { BtnSqrComponent } from '@/components/btn-sqr/btn-sqr.component';
import { BtnComponent } from '@/components/btn/btn.component';
import { CardsComponent } from '@/components/cards/cards.component';
import { FooterComponent } from '@/components/footer/footer.component';
import { SearchComponent } from '@/components/search/search.component';
import { TitleComponent } from '@/components/title/title.component';
import { ZoomComponent } from '@/components/zoom/zoom.component';
import { CardsService } from '@/services/cards.service';
import { LocalStorageService } from '@/services/local-storage.service';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    TitleComponent,
    BtnComponent,
    CommonModule,
    CardsComponent,
    ZoomComponent,
    BtnHqImageComponent,
    SearchComponent,
    BtnHqImageComponent,
    FooterComponent,
    BtnSqrComponent,
  ],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  cards = inject(CardsService);
  storage = inject(LocalStorageService);
  zoomLevel: number = 50;

  constructor() {
    if (this.storage.getItem('zoomLevel'))
      this.zoomLevel = Number(this.storage.getItem('zoomLevel'));
  }

  buttonPressed(event) {
    console.log(event);
  }

  getRandomCards() {
    this.cards.getRandomCards();
  }

  increaseZoom() {
    if (this.zoomLevel < 151) this.zoomLevel += 5;
    this.saveZoom();
  }

  decreaseZoom() {
    if (this.zoomLevel > 14) this.zoomLevel -= 5;
    this.saveZoom();
  }

  saveZoom() {
    this.storage.setItem('zoomLevel', this.zoomLevel.toString());
  }

  toggleHQImages() {
    this.cards.toggleHQImages();
  }
}
