import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ImageComponent } from '../image/image.component';
import { TitleComponent } from '../title/title.component';

@Component({
  selector: 'app-front',
  standalone: true,
  imports: [CommonModule, TitleComponent, ImageComponent],
  templateUrl: './front.component.html',
  styleUrl: './front.component.scss',
})
export class FrontComponent implements OnInit {
  @Input() data: CardDataItem;
  @Output() loaded = new EventEmitter<void>();
  @Input() show: 'front' | 'back';
  @Input() isHovered: boolean;

  ngOnInit(): void {
    // this.show = this.show === 'front' ? true : false;
  }

  onImageLoad(): void {
    this.loaded.emit();
  }
}
