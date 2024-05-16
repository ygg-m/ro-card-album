import { imageFiles } from '@/data/image_files';
import { inject, Injectable } from '@angular/core';
import { CardsService } from './cards.service';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  cards = inject(CardsService);
  imageFiles = imageFiles;

  constructor() {}

  searchById(id: string) {
    // Convert the search term to lowercase for case-insensitive search
    const searchTerm = id.toLowerCase().trim();

    // Filter the cardList based on the search term
    const filteredList = this.cards.cardList.filter((cardId) => {
      // Convert the cardId to lowercase for case-insensitive comparison
      const lowercaseCardId = cardId.toLowerCase();
      // Return true if the cardId contains the search term
      return lowercaseCardId.includes(searchTerm);
    });

    // Update the cardList with the filtered list
    this.cards.setCardIds(filteredList);
    this.cards.updateCardList();
  }
}
