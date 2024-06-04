import { CardsService } from '@/services/cards.service';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { SearchComponent } from '../search/search.component';
import { TabComponent } from './tab/tab.component';

interface Tab {
  label: string;
  icon: string;
  album: string;
}

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [TabComponent, CommonModule, SearchComponent],
  templateUrl: './tabs.component.html',
  styleUrl: './tabs.component.scss',
})
export class TabsComponent {
  cards = inject(CardsService);

  activeTabIndex: number = 0;

  tabs: Tab[] = [
    {
      label: 'Complete',
      icon: 'grid_view',
      album: 'all',
    },
    {
      label: 'Favorites',
      icon: 'star',
      album: 'favorite',
    },
    {
      label: 'Random',
      icon: 'playing_cards',
      album: 'random',
    },
    {
      label: 'Memory Game',
      icon: 'extension',
      album: 'random',
    },
  ];

  setTab(index: number) {
    this.activeTabIndex = index;
    console.log(this.activeTabIndex);
  }
}
