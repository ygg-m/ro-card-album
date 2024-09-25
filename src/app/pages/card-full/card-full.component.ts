import { TooltipDirective } from '@/directives/tooltip.directive';
import { card_data } from '@/pages/data/card_data';
import { CardDescriptionParserPipe } from '@/pipes/card-description-parser.pipe';
import { CardsService } from '@/services/cards.service';
import { NavigationService } from '@/services/navigation.service';
import { SettingsService } from '@/services/settings.service';
import { CardDataItem } from '@/types/cardData';
import { CommonModule, Location, NgOptimizedImage } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-card-full',
  standalone: true,
  imports: [
    CommonModule,
    TooltipDirective,
    CardDescriptionParserPipe,
    NgOptimizedImage,
  ],
  templateUrl: './card-full.component.html',
  styleUrl: './card-full.component.scss',
})
export class CardFullComponent implements OnInit, AfterViewInit {
  navigationService = inject(NavigationService);
  router = inject(Router);
  location = inject(Location);
  route = inject(ActivatedRoute);
  cards = inject(CardsService);
  setting = inject(SettingsService);

  @ViewChild('componentRoot') componentRoot: ElementRef;

  img: { [key: string]: string | number } = { url: '', width: 0, height: 0 };

  id: string;
  data: CardDataItem;

  favorited: boolean = false;
  url: string;

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.data = card_data[this.id];

    this.img['url'] = `../../assets/card/original/${this.data.id}.bmp`;
    this.img['width'] = 300;
    this.img['height'] = 400;

    this.url = `../../assets/card/original/${this.data.id}.bmp`;
    this.favorited = this.cards.isfavorite(this.data.id);
  }

  ngAfterViewInit(): void {
    this.updateDimensions();
  }

  goBack() {
    this.location.back();
  }

  imgLoad() {}

  updateDimensions() {
    this.img['width'] = this.componentRoot.nativeElement.offsetWidth - 32;
    this.img['height'] = this.componentRoot.nativeElement.offsetHeight - 32;
  }
}
