import card_data from '@/data/card_data.json';
import monster_data from '@/data/monster_data.json';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDescriptionParserPipe } from '@/pipes/card-description-parser.pipe';
import { CardsService } from '@/services/cards.service';
import { NavigationService } from '@/services/navigation.service';
import { SettingsService } from '@/services/settings.service';
import { CardDataItem } from '@/types/cardData';
import { MonsterData } from '@/types/monsterData';
import { CommonModule, Location, NgOptimizedImage } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  inject,
  NgZone,
  OnDestroy,
  OnInit,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CardIdComponent } from './card-id/card-id.component';
import { CardInfoComponent } from './card-info/card-info.component';
import { CardTitleComponent } from './card-title/card-title.component';
import { IconComponent } from "../../components/icon/icon.component";

@Component({
  selector: 'app-card-full',
  standalone: true,
  imports: [
    CommonModule,
    TooltipDirective,
    CardDescriptionParserPipe,
    NgOptimizedImage,
    CardIdComponent,
    CardTitleComponent,
    CardInfoComponent,
    IconComponent
],
  templateUrl: './card-full.component.html',
  styleUrl: './card-full.component.scss',
})
export class CardFullComponent implements OnInit, AfterViewInit, OnDestroy {
  upscaleSubscription: Subscription;

  navigationService = inject(NavigationService);
  router = inject(Router);
  location = inject(Location);
  route = inject(ActivatedRoute);
  cards = inject(CardsService);
  setting = inject(SettingsService);
  renderer = inject(Renderer2);
  ngZone = inject(NgZone);

  @ViewChild('componentRoot') componentRoot: ElementRef;
  @ViewChild('infoContainer') infoContainer: ElementRef;
  @ViewChild('imageContainer') imageContainer!: ElementRef;
  @ViewChild('cardImage') cardImage: ElementRef;

  // Card Image
  isLoading: boolean = true;
  originalImageUrl: string;
  upscaledImageUrl: string;

  // Navigation
  navigationOpacity: number = 0.1;

  // Card Info
  img: { [key: string]: string | number } = { url: '', width: 0, height: 0 };
  id: string;
  data: CardDataItem;
  borderRadius: number = 0.25;
  favorited: boolean = false;
  url: string;
  fontSizeID: number;
  flex: string;

  // Card Title
  titleFontSize: number;
  titleHeight: number;
  titlePaddingX: number;
  titlePaddingTop: number;
  titleStroke: number;
  titleWeight: number;
  titleMarginTop: number = 0;

  // Card ID
  idStroke: number;
  idPosition: string;
  cardBackground: string;

  // Info Container
  resizeObserver: ResizeObserver;
  infoHeight: number;
  infoRadius: string;
  dropFrom: MonsterData[];
  gap: number;

  // Table Info
  infoWidth: number;

  // Card Navigation
  navigationButtonOpacity: number = 0.5;
  navigationOpacitySubscription: Subscription;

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

    this.updateImagePath();
    this.loadImage();

    // Get monsters
    const dropFrom: MonsterData = Object.fromEntries(
      Object.entries(monster_data).filter(([id]) =>
        this.data.dropFrom?.includes(id),
      ),
    ) as MonsterData;

    // Subscribe to the 'upscale' observable to detect changes
    this.upscaleSubscription = this.setting.upscale$.subscribe((newUpscale) => {
      this.setting.upscale = newUpscale;
      this.updateImagePath();
    });

    // Navigation
    this.navigationOpacitySubscription =
      this.setting.navigationOpacity$.subscribe((opacity) => {
        this.navigationOpacity = opacity;
      });
  }

  ngOnDestroy(): void {
    if (this.upscaleSubscription) {
      this.upscaleSubscription.unsubscribe();
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.navigationOpacitySubscription) {
      this.navigationOpacitySubscription.unsubscribe();
    }
  }

  ngAfterViewInit(): void {
    this.setupResizeObserver();
    this.updateDimensions();
    this.updateBackgroundPath();
  }

  exit() {
    this.location.back();
  }

  imgLoad() {}

  setupResizeObserver() {
    if (!this.infoContainer) {
      console.error('infoContainer is not available');
      return;
    }

    try {
      this.resizeObserver = new ResizeObserver((entries) => {
        this.ngZone.run(() => {
          for (let entry of entries) {
            this.updateDimensions();
          }
        });
      });

      this.resizeObserver.observe(this.infoContainer.nativeElement);
      console.log('ResizeObserver set up successfully');
    } catch (error) {
      console.error('Error setting up ResizeObserver:', error);
    }
  }

  updateDimensions() {
    // Calc Image
    const containerWidth = this.componentRoot.nativeElement.offsetWidth;
    const containerHeight = this.componentRoot.nativeElement.offsetHeight;

    // Calculate dimensions based on width
    const widthBasedHeight = containerWidth / 0.75;

    // Calculate dimensions based on height
    const heightBasedWidth = (containerHeight - 32) * 0.75;

    if (widthBasedHeight <= containerHeight - 32) {
      // Width is the limiting factor
      this.img['width'] = containerWidth - 32; // Subtracting 32 for padding
      this.img['height'] = this.img['width'] / 0.75;
    } else {
      // Height is the limiting factor
      this.img['height'] = containerHeight - 32;
      this.img['width'] = this.img['height'] * 0.75;
    }

    this.borderRadius = this.calcBorderRadius();
    this.titleHeight = 0.068 * this.img['height'];
    this.titlePaddingX = 0.026 * this.img['width'];
    this.titleFontSize = (0.034 * this.img['height']) / 16;
    this.fontSizeID = (0.032 * this.img['height']) / 16;
    this.titlePaddingTop = 0.02 * this.img['height'];
    this.titleStroke = 0.01 * this.img['height'];
    this.titleWeight = 1.25 * this.img['height'];
    this.flex = containerWidth < this.img['width'] * 2 ? 'column' : 'row';

    if (this.data.type === 'morocc' || this.data.type === 'essence') {
      this.titleMarginTop = 0.07 * this.img['height'];
    }

    // Calc Info
    this.infoHeight = Number(this.img['height']) - 32;

    if (this.img['width'] * 2 - 32 >= containerWidth) {
      this.infoRadius = `${this.borderRadius}rem`;
      this.gap = 16;
    } else {
      this.infoRadius = `0 ${this.borderRadius}rem ${this.borderRadius}rem 0`;
      this.gap = 0;
    }
  }

  updateImagePath() {
    const url = '../../assets/card/';
    const original = 'original/';
    const upscale2x = 'upscale/realesrgan/2x/';
    const upscale3x = 'upscale/realesrgan/3x/';
    const upscale4x = 'upscale/realesrgan/4x/';
    const id = this.data.id;

    const originalExtension = '.bmp';
    const upscaledExtension = '.jpg';

    this.originalImageUrl = `${url}${original}${id}${originalExtension}`;

    switch (this.setting.upscale['scale']) {
      case '2x':
        this.img['url'] = `${url}${upscale2x}${id}${upscaledExtension}`;
        break;
      case '3x':
        this.img['url'] = `${url}${upscale3x}${id}${upscaledExtension}`;
        break;
      case '4x':
        this.img['url'] = `${url}${upscale4x}${id}${upscaledExtension}`;
        break;
      default:
        this.img['url'] = this.originalImageUrl;
        break;
    }
  }

  updateBackgroundPath() {
    let className = '';

    if (this.data.type === 'morocc' || this.data.type === 'essence') {
      switch (this.setting.upscale['scale']) {
        case '2x':
          className = 'x2';
          break;
        case '3x':
          className = 'x3';
          break;
        case '4x':
          className = 'x4';
          break;
        default:
          className = 'original';
          break;
      }
    }

    // Remove any previous class and add the new one
    this.renderer.removeClass(this.infoContainer.nativeElement, 'original');
    this.renderer.removeClass(this.infoContainer.nativeElement, 'x2');
    this.renderer.removeClass(this.infoContainer.nativeElement, 'x3');
    this.renderer.removeClass(this.infoContainer.nativeElement, 'x4');
    this.renderer.addClass(this.infoContainer.nativeElement, className);
  }

  calcBorderRadius(): number {
    const scaling = Number(this.img['height']) / 300;
    const newBorderRadius = 0.4 * scaling;

    return newBorderRadius;
  }

  loadImage() {
    // Set the image source to the original image first
    this.img['url'] = this.originalImageUrl;
    this.isLoading = true;

    // If the original and upscaled URLs are the same, we don't need to load a second image
    if (this.originalImageUrl === this.upscaledImageUrl) {
      this.isLoading = false;
      return;
    }

    // Load the upscaled image
    const upscaledImg = new Image();
    upscaledImg.src = this.upscaledImageUrl;
    upscaledImg.onload = () => {
      // When the upscaled image is loaded, update the src
      this.img['url'] = this.upscaledImageUrl;
      this.isLoading = false;
    };
    upscaledImg.onerror = () => {
      // If there's an error loading the upscaled image, keep the original
      this.isLoading = false;
    };
  }

  number(string: string | number): number {
    return Number(string);
  }

  nextCard() {
    // Implement next card logic
    console.log('Next card');
  }

  previousCard() {
    // Implement previous card logic
    console.log('Previous card');
  }
}
