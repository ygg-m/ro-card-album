import card_data from '@/data/card_data.json';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDescriptionParserPipe } from '@/pipes/card-description-parser.pipe';
import { CardsService } from '@/services/cards.service';
import { SettingsService } from '@/services/settings.service';
import { CardDataItem } from '@/types/cardData';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import {
  Component,
  inject,
  Input,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { IconComponent } from "../../icon/icon.component";

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [
    NgOptimizedImage,
    CommonModule,
    CardDescriptionParserPipe,
    TooltipDirective,
    IconComponent
],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss',
})
export class CardComponent implements OnInit {
  @Input() id: string;
  data: CardDataItem;
  cards = inject(CardsService);
  setting = inject(SettingsService);
  url: string;
  favorited: boolean;
  liked: boolean;
  showFront: boolean = false;
  cardInfo: boolean = false;
  divine_pride_url: string = 'https://www.divine-pride.net/database/item/';
  router = inject(Router);
  sanitizer = inject(DomSanitizer);

  async ngOnInit(): Promise<void> {
    if (this.id === 'random') {
      const randomNum = Math.floor(
        Math.random() * this.cards.album['complete'].length,
      );

      const randomID = this.cards.album['complete'][randomNum];
      this.id = randomID;
      this.data = card_data[randomID];
    } else this.data = card_data[this.id];

    console.log(this.data);

    this.url = `../../assets/card/original/${this.data.id}.bmp`;
    this.favorited = this.cards.isfavorite(this.data.id);
  }

  toggleFavorite() {
    this.cards.toggleFavorite(this.data.id);
    this.favorited = this.cards.isfavorite(this.data.id);
  }

  toggleLike() {
    // this.cards.toggleFavorite(this.data.id);
    this.liked = !this.liked;
  }

  toggleFlip() {
    this.showFront = !this.showFront;
  }

  imgLoad() {
    setTimeout(() => {
      this.cardInfo = true;
    }, 600);
    this.toggleFlip();
  }

  openCard(id: string) {
    this.setting.cardFull['album'] = this.getLastUrlSegment();
    this.router.navigate(['/card', id]);
  }

  getLastUrlSegment(): string {
    const segments = this.router.url.split('/');
    return segments[segments.length - 1];
  }

  getDescriptionHTML(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.data.htmlDescription);
  }
}
