import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ImageComponent } from '../image/image.component';
import { TitleComponent } from '../title/title.component';

@Component({
  selector: 'app-front',
  standalone: true,
  imports: [CommonModule, TitleComponent, ImageComponent],
  templateUrl: './front.component.html',
  styleUrl: './front.component.scss',
})
export class FrontComponent implements OnInit, OnChanges {
  @Input() data: CardDataItem;
  @Output() loaded = new EventEmitter<void>();
  @Input() show: 'front' | 'back';
  @Input() isHovered: boolean;
  @Input() favorited: boolean;

  favoriteAdded = false;
  favoriteRemoved = false;
  private previousState = false;

  ngOnInit(): void {
    // this.show = this.show === 'front' ? true : false;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isFavorite'] && !changes['isFavorite'].firstChange) {
      const currentValue = changes['isFavorite'].currentValue;
      const previousValue = changes['isFavorite'].previousValue;

      if (currentValue && !previousValue) {
        // Changed from false to true
        this.favoriteAdded = true;
        this.favoriteRemoved = false;
      } else if (!currentValue && previousValue) {
        // Changed from true to false
        this.favoriteAdded = false;
        this.favoriteRemoved = true;
      }
    }
  }

  onImageLoad(): void {
    this.loaded.emit();
  }

  onAnimationEnd() {
    this.favoriteAdded = false;
    this.favoriteRemoved = false;
  }
}
