import { card_data } from '@/data/card_data';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-sort',
  standalone: true,
  imports: [],
  templateUrl: './sort.component.html',
  styleUrl: './sort.component.scss',
})
export class SortComponent {
  @Input() album: string[];
  @Output() sortEmitter = new EventEmitter<string[]>();
  active: string = 'default';

  constructor() {
    const stored = localStorage.getItem('sort');

    if (stored) this.active = stored;
  }

  sortAlbum(option: 'default' | 'id' | 'name' | 'dateAdded') {
    const sortedAlbum = [...this.album]; // Create a copy to avoid mutating the original array
    switch (option) {
      case 'id':
        localStorage.setItem('sort', 'id');
        return sortedAlbum.sort((a, b) => {
          const idA = card_data[a].id;
          const idB = card_data[b].id;
          return idA.localeCompare(idB);
        });

      case 'name':
        localStorage.setItem('sort', 'name');
        return sortedAlbum.sort((a, b) => {
          const nameA = card_data[a].name.toLowerCase();
          const nameB = card_data[b].name.toLowerCase();
          return nameA.localeCompare(nameB);
        });

      case 'dateAdded':
        localStorage.setItem('sort', 'dateAdded');
        return sortedAlbum.sort((a, b) => {
          const dateA = new Date(card_data[a].dateAdded);
          const dateB = new Date(card_data[b].dateAdded);
          return dateA.getTime() - dateB.getTime();
        });

      case 'default':
      default:
        localStorage.setItem('sort', 'default');
        return this.album; // If the option is 'default', return the original order
    }
  }
}
