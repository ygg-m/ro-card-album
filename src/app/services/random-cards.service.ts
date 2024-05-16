import { imageFiles } from '@/data/image_files';
import { inject, Injectable, OnInit } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class RandomCardsService {
  NumOfRandomCards: number = 6;
  cardIds: string[] = [];
  cardList: string[] = [];
  imageFiles = imageFiles;
  path: string = '../../assets/upscale/';
  hqImages: boolean = true;
  storage = inject(LocalStorageService);
  loading: boolean = true;

  constructor() {
    if (this.storage.getItem('hq-images'))
      this.hqImages =
        this.storage.getItem('hq-images') == 'true' ? true : false;
    this.updatePath();
    this.getRandomCards();
  }

  loadCards() {
    this.loading = true;
    const promises: Promise<string>[] = [];
    this.cardIds.forEach((cardId) => {
      const imageUrl = `${this.path}${cardId}.${this.getImageExtension()}`;
      promises.push(this.loadImage(imageUrl).then(() => imageUrl));
    });

    Promise.all(promises)
      .then((cardIds) => {
        this.cardList = cardIds;
        this.loading = false;
      })
      .catch(() => {
        console.error('An error occurred while loading images.');
        this.loading = false;
      });
  }

  loadImage(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve();
      };
      img.onerror = () => {
        reject();
      };
      img.src = url;
    });
  }

  toggleHQImages() {
    this.hqImages = !this.hqImages;
    this.updatePath();
    this.updateCardList();
    this.storage.setItem('hq-images', this.hqImages.toString());
  }

  updateCardList() {
    this.cardIds.forEach((cardId, index) => {
      this.cardList[index] = `${cardId}.${this.getImageExtension()}`;
    });
    this.loadCards();
  }

  private updatePath() {
    this.path = this.hqImages
      ? '../../assets/upscale/'
      : '../../assets/cardbmp/';
  }

  private getImageExtension(): string {
    return this.hqImages ? 'png' : 'bmp';
  }

  increaseNumOfRandomCards() {
    this.NumOfRandomCards++;
  }

  decreaseNumOfRandomCards() {
    if (this.NumOfRandomCards > 1) this.NumOfRandomCards--;
  }

  getRandomCards() {
    const newRandomCardIds: string[] = [];
    for (let i = 0; i < this.NumOfRandomCards; i++) {
      newRandomCardIds.push(this.getRandomId());
    }
    this.cardIds = newRandomCardIds;
    this.updateCardList();
  }

  private getRandomId(): string {
    const randomIndex = Math.floor(Math.random() * imageFiles.length);
    const randomFilename = imageFiles[randomIndex];
    return randomFilename;
  }
}
