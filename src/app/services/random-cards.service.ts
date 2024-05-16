import { imageFiles } from '@/data/image_files';
import { inject, Injectable, OnInit } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class RandomCardsService {
  NumOfRandomCards: number = 6;
  cardList: string[] = [];
  imageFiles = imageFiles;
  path: string = '../../assets/upscale/';
  hqImages: boolean = true;
  storage = inject(LocalStorageService);

  constructor() {
    if (this.storage.getItem('hq-images'))
      this.hqImages =
        this.storage.getItem('hq-images') == 'true' ? true : false;
    this.updatePath();
  }

  toggleHQImages() {
    this.hqImages = !this.hqImages;
    this.updateCardList();
    this.updatePath();
    this.storage.setItem('hq-images', this.hqImages.toString());
  }

  updateCardList() {
    this.cardList.forEach((card, index) => {
      const randomId = card.split('.')[0];
      this.cardList[index] = `${randomId}.${this.getImageExtension()}`;
    });
  }

  updatePath() {
    this.path = this.hqImages
      ? '../../assets/upscale/'
      : '../../assets/cardbmp/';
  }

  private getImageExtension(): string {
    return this.hqImages ? 'png' : 'bmp';
  }

  increaseNumOfRandomCards() {}

  decreaseNumOfRandomCards() {
    if (this.NumOfRandomCards > 1) this.NumOfRandomCards--;
  }

  getRandomCards() {
    const newRandomCards = [];
    for (let i = 0; i < this.NumOfRandomCards; i++) {
      newRandomCards.push(`${this.getRandomId()}.${this.getImageExtension()}`);
    }
    this.cardList = newRandomCards;
  }

  getRandomId(): string {
    const randomIndex = Math.floor(Math.random() * imageFiles.length);
    const randomFilename = imageFiles[randomIndex];
    return randomFilename;
  }
}
