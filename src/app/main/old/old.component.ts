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
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';

@Component({
  selector: 'app-old',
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
    FormsModule,
  ],
  templateUrl: './old.component.html',
})
export class OldComponent {
  cards = inject(CardsService);
  storage = inject(LocalStorageService);
  zoomLevel: number = 30;
  intervalId;

  // Options
  original_scale = false;
  hq_2x = false;
  hq_3x = false;
  hq_4x = false;
  model_anime = false;
  model_nomos = false;
  model_LSDIRplus = false;

  option_open = false;
  form: FormGroup;
  fb = inject(FormBuilder);

  constructor() {
    const zoomLevel = this.storage.getItem('zoomLevel');
    if (zoomLevel) this.zoomLevel = Number(zoomLevel);

    const optionOpen = this.storage.getItem('option_open');
    if (optionOpen) this.option_open = Boolean(optionOpen);
  }

  ngOnInit(): void {}

  buttonPressed(event) {
    console.log(event);
  }

  getRandomCards() {
    this.cards.getRandomCards();
  }

  increaseZoom() {
    if (this.zoomLevel < 800) this.zoomLevel += 5;
    this.saveZoom();
  }

  decreaseZoom() {
    if (this.zoomLevel > 80) this.zoomLevel -= 5;
    this.saveZoom();
  }

  openOptions() {
    this.option_open = true;
    this.storage.setItem('option_open', this.option_open.toString());
  }

  closeOptions() {
    this.option_open = false;
    this.storage.setItem('option_open', this.option_open.toString());
  }

  startRepeating(fun: Function) {
    this.intervalId = setInterval(() => {
      fun();
    }, 100);
  }

  stopRepeating(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  saveZoom() {
    this.storage.setItem('zoomLevel', this.zoomLevel.toString());
  }

  toggleHQImages() {
    this.cards.toggleHQImages();
  }

  cardScaleCheckbox(e) {
    const checkbox = e.target.name;
    console.log(this[checkbox]);
    if (this[checkbox]) {
      this.original_scale = checkbox === 'original_scale' ? true : false;
      this.hq_2x = checkbox === 'hq_2x' ? true : false;
      this.hq_3x = checkbox === 'hq_3x' ? true : false;
      this.hq_4x = checkbox === 'hq_4x' ? true : false;
    }
  }

  onCheckboxChange(e) {
    const checkbox = e.target.name;

    if (this[checkbox]) {
      this.original_scale = checkbox === 'original_scale' ? true : false;
      this.hq_2x = checkbox === 'hq_2x' ? true : false;
      this.hq_3x = checkbox === 'hq_3x' ? true : false;
      this.hq_4x = checkbox === 'hq_4x' ? true : false;
      this.model_anime = checkbox === 'model_anime' ? true : false;
      this.model_nomos = checkbox === 'model_nomos' ? true : false;
      this.model_LSDIRplus = checkbox === 'model_LSDIRplus' ? true : false;
    }
  }
}
