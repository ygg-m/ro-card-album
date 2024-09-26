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
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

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
export class CardFullComponent implements OnInit, AfterViewInit, OnDestroy {
  upscale: { [key: string]: string };
  upscaleSubscription: Subscription;

  navigationService = inject(NavigationService);
  router = inject(Router);
  location = inject(Location);
  route = inject(ActivatedRoute);
  cards = inject(CardsService);
  setting = inject(SettingsService);

  @ViewChild('componentRoot') componentRoot: ElementRef;

  // Card Info
  img: { [key: string]: string | number } = { url: '', width: 0, height: 0 };
  id: string;
  data: CardDataItem;
  borderRadius: number = 0.25;
  favorited: boolean = false;
  url: string;
  fontSizeID: number;
  titleFontSize: number;
  titleHeight: number;
  titlePadding: number;
  titleStroke: number;
  titleWeight: number;

  // Table Info
  infoWidth: number;

  @HostListener('window:resize', ['$event'])
  onResize(event: Event) {
    this.updateDimensions();
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.data = card_data[this.id];

    this.img['url'] = `../../assets/card/original/${this.data.id}.bmp`;
    this.img['width'] = 300;
    this.img['height'] = 400;

    this.favorited = this.cards.isfavorite(this.data.id);

    // Subscribe to the 'upscale' observable to detect changes
    this.upscaleSubscription = this.setting.upscale$.subscribe((newUpscale) => {
      this.setting.upscale = newUpscale;
      this.updateImagePath();
    });
  }

  ngOnDestroy(): void {
    if (this.upscaleSubscription) {
      this.upscaleSubscription.unsubscribe();
    }
  }

  ngAfterViewInit(): void {
    this.updateDimensions();
  }

  goBack() {
    this.location.back();
  }

  imgLoad() {}

  updateDimensions() {
    // Calc Image
    this.img['height'] = this.componentRoot.nativeElement.offsetHeight - 32;
    this.img['width'] = (this.img['height'] + 2) * 0.75;
    this.borderRadius = this.calcBorderRadius();
    this.titleHeight = 0.068 * this.img['height'];
    this.titleFontSize = (0.034 * this.img['height']) / 16;
    this.fontSizeID = (0.032 * this.img['height']) / 16;
    this.titlePadding = 0.02 * this.img['height'];
    this.titleStroke = 0.01 * this.img['height'];
    this.titleWeight = 1.25 * this.img['height'];

    // Calc Info
    this.infoWidth =
      this.componentRoot.nativeElement.offsetWidth -
      32 -
      16 -
      this.img['width'];
  }

  updateImagePath() {
    const url = '../../assets/card/';
    const original = 'original/';
    const upscale2x = 'upscale/realesrgan/2x/';
    const upscale3x = 'upscale/realesrgan/3x/';
    const upscale4x = 'upscale/realesrgan/4x/';
    const id = this.data.id;
    const extension =
      this.setting.upscale['scale'] === 'original' ? '.bmp' : '.jpg';

    switch (this.setting.upscale['scale']) {
      case 'original':
        this.img['url'] = `${url}${original}${id}${extension}`;
        break;
      case '2x':
        this.img['url'] = `${url}${upscale2x}${id}${extension}`;
        break;
      case '3x':
        this.img['url'] = `${url}${upscale3x}${id}${extension}`;
        break;
      case '4x':
        this.img['url'] = `${url}${upscale4x}${id}${extension}`;
        break;
      default:
        this.img['url'] = `${url}${original}${id}${extension}`;
        break;
    }
  }

  calcBorderRadius(): number {
    const scaling = Number(this.img['height']) / 300;
    const newBorderRadius = 0.4 * scaling;

    return newBorderRadius;
  }
}
