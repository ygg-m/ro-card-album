import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import { Component, effect, inject, Input } from '@angular/core';
import { CardComponent } from '@/shared/components/card/card.component';

@Component({
  selector: 'app-card-album',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './card-album.component.html',
  styleUrl: './card-album.component.scss',
})
export class CardAlbumComponent {
  @Input() album: 'complete' | 'your' = 'complete';
  albumCards: string[] = [];

  settings = inject(SettingsService);

  constructor() {
    // re-run whenever signal changes
    effect(() => {
      this.albumCards = this.settings.albumConfig()[this.album].albumCards;
    });
  }
}
