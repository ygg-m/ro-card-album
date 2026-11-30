import { IconComponent } from '@/components/icon/icon.component';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { SettingsService } from '@/services/settings.service';
import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ButtonLikeComponent } from './button-like/button-like.component';

@Component({
  selector: 'app-buttons',
  standalone: true,
  imports: [CommonModule, TooltipDirective, IconComponent, ButtonLikeComponent],
  templateUrl: './buttons.component.html',
  styleUrl: './buttons.component.scss',
})
export class ButtonsComponent implements OnInit, OnDestroy {
  @Input() data: CardDataItem;
  @Input() favorited: boolean;
  @Input() isHovered: boolean;
  @Output() toggleFavorite = new EventEmitter<void>();

  readonly divinePrideUrl = 'https://www.divine-pride.net/database/item/';
  showAtTop = false;
  SettingsService = inject(SettingsService);
  // LikeService = inject(LikeService);
  router = inject(Router);

  isLiked$: Observable<boolean>;
  likeCount$: Observable<number>;

  elementRef = inject(ElementRef);
  private ngZone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);
  private scrollContainer: HTMLElement | Window;
  private intersectionObserver: IntersectionObserver;

  private scrollHandler: () => void;
  private resizeHandler: () => void;

  ngOnInit() {
    // Find scrollable parent or default to window
    this.scrollContainer =
      this.findScrollableParent(this.elementRef.nativeElement) || window;

    // Set up intersection observer
    this.setupIntersectionObserver();

    // Add scroll listener
    this.ngZone.runOutsideAngular(() => {
      this.scrollContainer.addEventListener(
        'scroll',
        () => {
          requestAnimationFrame(() => {
            this.updatePosition();
          });
        },
        { passive: true },
      );
    });

    // this.isLiked$ = this.LikeService.isLiked(this.data.id);
    // this.likeCount$ = this.LikeService.getLikeCount(this.data.id);
  }

  private setupIntersectionObserver() {
    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          this.updatePosition();
        }
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
      },
    );

    this.intersectionObserver.observe(this.elementRef.nativeElement);
  }

  private findScrollableParent(element: HTMLElement): HTMLElement | null {
    let style;
    let parent = element.parentElement;

    while (parent) {
      style = window.getComputedStyle(parent);
      if (/(auto|scroll)/.test(style.overflow + style.overflowY)) {
        return parent;
      }
      parent = parent.parentElement;
    }

    return null;
  }

  ngAfterViewInit() {
    this.updatePosition();
  }

  ngOnDestroy() {
    window.removeEventListener('scroll', this.scrollHandler, true);
    window.removeEventListener('resize', this.resizeHandler);
  }

  onControlMouseEnter() {
    this.isHovered = true;
    this.updatePosition();
  }

  onControlMouseLeave() {
    this.isHovered = false;
    this.updatePosition();
  }

  private updatePosition() {
    const element = this.elementRef.nativeElement;
    const rect = element.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const bottomSpace = windowHeight - rect.bottom;
    const topSpace = rect.top;

    // Calculate threshold based on the control's height
    const threshold = 62; // Adjust this value based on your control's height

    this.ngZone.run(() => {
      const newShowAtTop = bottomSpace < threshold && topSpace > bottomSpace;
      if (this.showAtTop !== newShowAtTop) {
        this.showAtTop = newShowAtTop;
        this.cdr.detectChanges();
      }
    });
  }

  onToggleFavorite(): void {
    this.toggleFavorite.emit();
  }

  openCard(id: string): void {
    const currentAlbum = this.getLastUrlSegment();
    this.SettingsService.setCardFull({ album: currentAlbum });
    this.router.navigate(['/card', id]);
  }

  private getLastUrlSegment(): string {
    const segments = this.router.url.split('/');
    return segments[segments.length - 1];
  }

  // toggleLike() {
  //   this.LikeService.likeItem(this.data.id).subscribe();
  // }
}
