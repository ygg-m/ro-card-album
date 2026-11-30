import { CardsService } from '@/services/cards.service';
import { CardDataItem } from '@/types/cardData';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import {
  Component,
  ElementRef,
  inject,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-card-sm',
  standalone: true,
  imports: [CommonModule, NgOptimizedImage],
  templateUrl: './card-sm.component.html',
})
export class CardSmComponent implements OnInit, OnDestroy {
  cards = inject(CardsService);
  @Input() zoomLevel: number = 0;
  @Input() data: CardDataItem;
  @Input() url: string;
  @Input() name: string;
  @Input() index: number;
  loading: boolean = true;
  srcset: string;
  radius: string = '0 0 16px 16px';

  host = inject(ElementRef);
  zone = inject(NgZone);
  width$ = new BehaviorSubject<number>(0);

  observer;

  ngOnInit(): void {
    this.calcRadius();
    this.name = this.data.name;
    this.url = this.cards.getImageUrl(this.data.id);
    this.getSrcSet();
    this.loadImage(this.url);

    this.observer = new ResizeObserver((entries) => {
      this.zone.run(() => {
        this.width$.next(entries[0].contentRect.width);
        this.getImageUrl();
      });
    });

    this.observer.observe(this.host.nativeElement);
  }

  ngOnDestroy() {
    this.observer.unobserve(this.host.nativeElement);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('zoomLevel' in changes) this.calcRadius();
  }

  calcRadius() {
    const bottomRadius = ((this.zoomLevel / 9) * (16 / 50)).toString();
    const topRadius = (((this.zoomLevel / 9) * (16 / 50)) / 2).toString();
    this.radius = `${topRadius}px ${topRadius}px ${bottomRadius}px ${bottomRadius}px`;
  }

  selectCard(index: number) {
    this.cards.current_index = index;
    this.cards.card_showcase = true;
  }

  getSrcSet() {
    const upscale_2x = `${this.cards.getUpscaleUrl('2x', this.data.id)}`;
    const upscale_3x = `${this.cards.getUpscaleUrl('3x', this.data.id)}`;
    const upscale_4x = `${this.cards.getUpscaleUrl('4x', this.data.id)}`;
    this.srcset = `${upscale_2x} 300w, ${upscale_3x} 600w, ${upscale_4x} 900w, `;
  }

  getImageUrl() {
    const width = this.width$.getValue();
    const path = `../../assets/`;
    const id = this.data.id;

    const HQ_2x = this.cards.HQ_2x;

    if (width <= 300) this.url = `${path}card_original/${id}.bmp`;

    if (HQ_2x && width > 300 && width <= 600)
      this.url = `${path}card_upscale_2x/${id}.png`;
  }

  loadImage(url: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = (img) => {
        this.loading = false;
        return img;
      };
      img.onerror = (err) => {
        this.loading = false;
        console.log('Failed to load the image.', err);
        return err;
      };
      img.src = url;
    });
  }
}
