import { imageFiles } from '@/data/image_files';
import { inject, Injectable, OnInit } from '@angular/core';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class CardsService {
  NumOfRandomCards: number = 6;
  cardSelected: string = '4402';
  cardIds: string[] = [];
  cardList: string[] = [];
  showCardList: string[] = [];
  imageFiles = imageFiles;
  path: string = '../../assets/upscale/';
  hqImages: boolean = true;
  storage = inject(LocalStorageService);
  loading: boolean = true;
  MAX_INITIAL_IMAGES = 30;
  showCardInfo: boolean = true;

  constructor() {
    if (this.storage.getItem('hq-images'))
      this.hqImages =
        this.storage.getItem('hq-images') == 'true' ? true : false;
    if (this.storage.getItem('NumOfRandomCards'))
      this.NumOfRandomCards = Number(this.storage.getItem('NumOfRandomCards'));
    this.updatePath();
    this.getRandomCards();
  }

  loadCards() {
    this.loading = true;
    const promises: Promise<string>[] = [];
    const numInitialImages = Math.min(
      this.NumOfRandomCards,
      this.MAX_INITIAL_IMAGES
    );

    for (let i = 0; i < numInitialImages; i++) {
      const imageUrl = `${this.path}${
        this.cardIds[i]
      }.${this.getImageExtension()}`;
      promises.push(this.loadImage(imageUrl).then(() => imageUrl));
    }

    Promise.all(promises)
      .then((cardIds) => {
        this.showCardList = cardIds;
        this.loading = false;
      })
      .catch(() => {
        console.error('An error occurred while loading images.');
        this.loading = false;
      });
  }

  loadMoreImages() {
    const startIndex = this.showCardList.length;

    const endIndex = Math.min(
      startIndex + this.MAX_INITIAL_IMAGES,
      this.cardList.length
    );

    const promises: Promise<string>[] = [];

    for (let i = startIndex; i < endIndex; i++) {
      const cardId = this.cardList[i];
      const imageUrl = `${this.path}${cardId}`;
      const promise = this.loadImage(imageUrl);
      promises.push(promise.then(() => imageUrl));
    }

    Promise.all(promises).then((cardIds) => {
      this.showCardList.push(...cardIds);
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

  setCardIds(ids: string[]) {
    this.cardIds = ids;
  }

  updatePath() {
    this.path = this.hqImages
      ? '../../assets/upscale/'
      : '../../assets/cardbmp/';
  }

  getImageExtension(): string {
    return this.hqImages ? 'png' : 'bmp';
  }

  increaseNumOfRandomCards() {
    this.NumOfRandomCards++;
    this.storage.setItem('NumOfRandomCards', this.NumOfRandomCards.toString());
  }

  decreaseNumOfRandomCards() {
    if (this.NumOfRandomCards > 1) this.NumOfRandomCards--;
    this.storage.setItem('NumOfRandomCards', this.NumOfRandomCards.toString());
  }

  getRandomCards() {
    const newRandomCardIds: string[] = [];
    for (let i = 0; i < this.NumOfRandomCards; i++) {
      newRandomCardIds.push(this.getRandomId());
    }
    this.cardIds = newRandomCardIds;
    this.updateCardList();
  }

  getRandomId(): string {
    const randomIndex = Math.floor(Math.random() * imageFiles.length);
    const randomFilename = imageFiles[randomIndex];
    return randomFilename;
  }

  getAllCards() {
    this.cardIds = imageFiles;
    this.updateCardList();
  }

  setSelectedCard(id: string) {
    this.cardSelected = id;
  }

  openCardInfo(id: string) {
    this.cardSelected = id;
    this.showCardInfo = true;
  }

  closeCardInfo() {
    this.showCardInfo = false;
  }
}
