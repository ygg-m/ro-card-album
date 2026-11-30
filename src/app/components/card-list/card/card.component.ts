import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import card_data from '@/data/card_data.json';
import { CardsService } from '@/services/cards.service';
import { SettingsService } from '@/services/settings.service';
import { CardDataItem } from '@/types/cardData';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { IconComponent } from '../../icon/icon.component';
import { BackComponent } from './back/back.component';
import { ButtonsComponent } from './buttons/buttons.component';
import { FrontComponent } from './front/front.component';
import { CardTypeStyleDirective } from './type-style.directive';

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [
    CommonModule,
    ButtonsComponent,
    BackComponent,
    FrontComponent,
    CardTypeStyleDirective,
    IconComponent,
  ],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
  animations: [
    trigger('shadowState', [
      state(
        'normal',
        style({
          boxShadow: '0 2px 3px 0 rgba(0, 0, 0, 0.25)',
        }),
      ),
      state(
        'hover',
        style({
          boxShadow: '0 2px 9px 0 rgba(0, 0, 0, 0.25)',
        }),
      ),
      transition('normal <=> hover', [animate('0.25s')]),
    ]),
  ],
})
export class CardComponent implements OnInit {
  @Input() id: string;
  @Output() loaded = new EventEmitter<void>();

  private cardsService = inject(CardsService);
  private settingsService = inject(SettingsService);
  private router = inject(Router);

  data: CardDataItem;
  showing: 'front' | 'back' = 'back';
  showFront: boolean = false;
  reveal: boolean = false;
  isHovered: boolean = false;

  isFavorited$: Observable<boolean>;
  favoriteAdded = false;
  favoriteRemoved = false;

  ngOnInit(): void {
    this.data = card_data[this.id];

    this.isFavorited$ = this.cardsService.favorites$.pipe(
      map((favorites) => favorites.includes(this.id)),
    );
  }

  flipCard(): void {
    if (this.showing == 'front') this.showing = 'back';
    else this.showing = 'front';
  }

  openCard(id: string): void {
    const currentAlbum = this.getLastUrlSegment();
    this.settingsService.setCardFull({ album: currentAlbum });
    this.router.navigate(['/card', id]);
  }

  onToggleFavorite(): void {
    this.cardsService.toggleFavorite(this.id);
    if (this.cardsService.getFavorites().includes(this.id)) {
      this.favoriteAdded = true;
      this.favoriteRemoved = false;
    } else {
      this.favoriteAdded = false;
      this.favoriteRemoved = true;
    }
  }

  private getLastUrlSegment(): string {
    const segments = this.router.url.split('/');
    return segments[segments.length - 1];
  }

  onImageLoad(): void {
    this.flipCard();
    this.reveal = true;
  }

  onAnimationEnd() {
    this.favoriteAdded = false;
    this.favoriteRemoved = false;
  }
}
