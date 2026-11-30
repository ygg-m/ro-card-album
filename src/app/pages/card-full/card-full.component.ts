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
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';

import { CardsService } from '@/services/cards.service';
import { NavigationService } from '@/services/navigation.service';
import { SettingsService } from '@/services/settings.service';

import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDescriptionParserPipe } from '@/pipes/card-description-parser.pipe';

import { IconComponent } from '../../components/icon/icon.component';
import { CardIdComponent } from './card-id/card-id.component';
import { CardInfoComponent } from './card-info/card-info.component';
import { CardTitleComponent } from './card-title/card-title.component';
import { NavbarComponent } from './navbar/navbar.component';

import { CardDataItem } from '@/types/cardData';
import { MonsterData } from '@/types/monsterData';

import card_data from '@/data/card_data.json';
import monster_data from '@/data/monster_data.json';
import { Visibility } from '@/types/settings';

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
    IconComponent,
    NavbarComponent,
  ],
  templateUrl: './card-full.component.html',
  styleUrls: ['./card-full.component.scss'],
})
export class CardFullComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('componentRoot') componentRoot: ElementRef;
  @ViewChild('infoContainer') infoContainer: ElementRef;
  @ViewChild('imageContainer') imageContainer: ElementRef;
  @ViewChild('cardImage') cardImage: ElementRef;

  private subscriptions: Subscription[] = [];
  private resizeObserver: ResizeObserver;

  navigationService = inject(NavigationService);
  location = inject(Location);
  route = inject(ActivatedRoute);
  cardsService = inject(CardsService);
  settingsService = inject(SettingsService);

  visibility$: Observable<Visibility>; // Updated type
  isLoading = true;
  originalImageUrl: string;
  upscaledImageUrl: string;
  navigationOpacity = 0.65;
  navigationButtonOpacity = 0.5;

  img: { url: string; width: number; height: number } = {
    url: '',
    width: 0,
    height: 0,
  };
  id: string;
  data: CardDataItem;
  borderRadius = 0.25;

  // Favorited
  private favoritedSubject = new BehaviorSubject<boolean>(false);
  favorited$: Observable<boolean> = this.favoritedSubject.asObservable();

  flex: string;

  titleStyles = {
    fontSize: 0,
    height: 0,
    paddingX: 0,
    paddingTop: 0,
    stroke: 0,
    weight: 0,
    marginTop: 0,
  };

  fontSizeID: number;
  idStroke: number;
  idPosition: string;
  cardBackground: string;

  infoStyles = {
    height: 0,
    radius: '',
    width: 0,
  };

  dropFrom: MonsterData[];
  gap: number;

  constructor() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.data = card_data[this.id];
    this.visibility$ = this.settingsService.visibility$;
  }

  @HostListener('window:resize')
  onResize() {
    this.updateDimensions();
  }

  ngOnInit() {
    this.initializeImage();
    this.subscribeToSettings();
    this.getMonsterData();
    this.setupFavoritedSubscription();
  }

  ngAfterViewInit() {
    this.setupResizeObserver();
    this.updateDimensions();
    this.updateBackgroundPath();
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  private setupFavoritedSubscription() {
    this.subscriptions.push(
      this.favorited$.subscribe((value) => console.log(value)),
    );
  }

  private initializeImage() {
    this.img = {
      url: `../../assets/card/original/${this.data.id}.bmp`,
      width: 300,
      height: 400,
    };
    this.updateImagePath();
    this.loadImage();
  }

  private subscribeToSettings() {
    this.subscriptions.push(
      this.settingsService.upscale$.subscribe(() => {
        this.updateImagePath();
      }),
      this.settingsService.navigationOpacity$.subscribe((opacity) => {
        this.navigationOpacity = opacity;
      }),
    );
  }

  private getMonsterData() {
    this.dropFrom = Object.fromEntries(
      Object.entries(monster_data).filter(([id]) =>
        this.data.dropFrom?.includes(id),
      ),
    ) as unknown as MonsterData[];
  }

  private setupResizeObserver() {
    if (!this.infoContainer) {
      console.error('infoContainer is not available');
      return;
    }

    this.resizeObserver = new ResizeObserver(() => {
      this.updateDimensions();
    });

    this.resizeObserver.observe(this.infoContainer.nativeElement);
  }

  updateDimensions() {
    const containerWidth = this.componentRoot.nativeElement.offsetWidth;
    const containerHeight = this.componentRoot.nativeElement.offsetHeight;

    this.calculateImageDimensions(containerWidth, containerHeight);
    this.calculateTitleStyles();
    this.calculateInfoStyles(containerWidth);
    this.updateFlexDirection(containerWidth);
  }

  private calculateImageDimensions(
    containerWidth: number,
    containerHeight: number,
  ) {
    const widthBasedHeight = containerWidth / 0.75;
    const heightBasedWidth = (containerHeight - 32) * 0.75;

    if (widthBasedHeight <= containerHeight - 32) {
      this.img.width = containerWidth - 32;
      this.img.height = this.img.width / 0.75;
    } else {
      this.img.height = containerHeight - 32;
      this.img.width = this.img.height * 0.75;
    }

    this.borderRadius = this.calcBorderRadius();
  }

  private calculateTitleStyles() {
    this.titleStyles = {
      height: 0.068 * this.img.height,
      paddingX: 0.026 * this.img.width,
      fontSize: (0.034 * this.img.height) / 16,
      paddingTop: 0.02 * this.img.height,
      stroke: 0.01 * this.img.height,
      weight: 1.25 * this.img.height,
      marginTop:
        this.data.type === 'morocc' || this.data.type === 'essence'
          ? 0.07 * this.img.height
          : 0,
    };
    this.fontSizeID = (0.032 * this.img.height) / 16;
  }

  private calculateInfoStyles(containerWidth: number) {
    this.infoStyles = {
      height: this.img.height - 32,
      radius:
        this.img.width * 2 - 32 >= containerWidth
          ? `${this.borderRadius}rem`
          : `0 ${this.borderRadius}rem ${this.borderRadius}rem 0`,
      width: 0, // You might want to calculate this based on your requirements
    };
    this.gap = this.img.width * 2 - 32 >= containerWidth ? 16 : 0;
  }

  private updateFlexDirection(containerWidth: number) {
    this.flex = containerWidth < this.img.width * 2 ? 'column' : 'row';
  }

  updateImagePath() {
    const baseUrl = '../../assets/card/';
    const id = this.data.id;
    const originalExtension = '.bmp';
    const upscaledExtension = '.jpg';

    this.originalImageUrl = `${baseUrl}original/${id}${originalExtension}`;

    const upscaleSettings = this.settingsService.getUpscale();
    const scale = upscaleSettings.scale;

    if (scale === '2x' || scale === '3x' || scale === '4x') {
      this.img.url = `${baseUrl}upscale/realesrgan/${scale}/${id}${upscaledExtension}`;
    } else {
      this.img.url = this.originalImageUrl;
    }
  }

  updateBackgroundPath() {
    const upscaleSettings = this.settingsService.getUpscale();
    const scale = upscaleSettings.scale;
    let className = 'original';

    if (this.data.type === 'morocc' || this.data.type === 'essence') {
      className =
        scale === '2x' || scale === '3x' || scale === '4x'
          ? `x${scale[0]}`
          : 'original';
    }

    this.infoContainer.nativeElement.className = className;
  }

  calcBorderRadius(): number {
    return 0.4 * (this.img.height / 300);
  }

  loadImage() {
    this.img.url = this.originalImageUrl;
    this.isLoading = true;

    if (this.originalImageUrl === this.upscaledImageUrl) {
      this.isLoading = false;
      return;
    }

    const upscaledImg = new Image();
    upscaledImg.src = this.upscaledImageUrl;
    upscaledImg.onload = () => {
      this.img.url = this.upscaledImageUrl;
      this.isLoading = false;
    };
    upscaledImg.onerror = () => {
      this.isLoading = false;
    };
  }

  exit() {
    this.location.back();
  }

  nextCard() {
    console.log('Next card');
    // Implement next card logic
  }

  previousCard() {
    console.log('Previous card');
    // Implement previous card logic
  }
}
