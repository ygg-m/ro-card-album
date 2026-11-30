import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-card-image-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './card-image-loader.component.html',
  styleUrl: './card-image-loader.component.scss',
})
export class CardImageLoaderComponent {
  @Input() originalSrc: string;
  @Input() upscaledSrc: string;
  @Input() alt: string;
  @Input() width: number;
  @Input() height: number;
  @Input() borderRadius: number;
  @Input() mask: boolean;

  isLoading = true;
  currentSrc: string;

  ngOnInit() {
    this.currentSrc = this.originalSrc;
    this.loadUpscaledImage();
  }

  loadUpscaledImage() {
    const img = new Image();
    img.src = this.upscaledSrc;
    img.onload = () => {
      this.currentSrc = this.upscaledSrc;
      this.isLoading = false;
    };
    img.onerror = () => {
      this.isLoading = false;
    };
  }

  onImageLoad() {
    if (this.currentSrc === this.upscaledSrc) {
      this.isLoading = false;
    }
  }
}
