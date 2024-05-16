import { imageFiles } from '@/data/image_files';
import { inject, Injectable } from '@angular/core';
import { RandomCardsService } from './random-cards.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  cards = inject(RandomCardsService);
  imageFiles = imageFiles;

  constructor() {}
}
