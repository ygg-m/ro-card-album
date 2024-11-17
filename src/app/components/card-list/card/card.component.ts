import { CommonModule, NgOptimizedImage } from '@angular/common';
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
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDescriptionParserPipe } from '@/pipes/card-description-parser.pipe';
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
    NgOptimizedImage,
    CommonModule,
    CardDescriptionParserPipe,
    TooltipDirective,
    IconComponent,
    ButtonsComponent,
    BackComponent,
    FrontComponent,
    CardTypeStyleDirective,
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
          boxShadow: '0 16px 32px 0 rgba(0, 0, 0, 0.4)',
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

  ngOnInit(): void {
    this.data = card_data[this.id];

    this.isFavorited$ = this.cardsService.favorites$.pipe(
      map((favorites) => favorites.includes(this.id)),
    );
  }

  flipCard(): void {
    if (this.showing == 'front') this.showing = 'back';
    else this.showing = 'front';

    console.log('Showing: ', this.showing);
  }

  openCard(id: string): void {
    const currentAlbum = this.getLastUrlSegment();
    this.settingsService.setCardFull({ album: currentAlbum });
    this.router.navigate(['/card', id]);
  }

  onToggleFavorite(): void {
    this.cardsService.toggleFavorite(this.id);
  }

  private getLastUrlSegment(): string {
    const segments = this.router.url.split('/');
    return segments[segments.length - 1];
  }

  onImageLoad(): void {
    this.flipCard();
    this.reveal = true;
  }
}
