import { CardsService } from '@/services/cards.service';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
} from '@angular/core';

@Component({
  selector: 'app-image',
  standalone: true,
  imports: [CommonModule, NgOptimizedImage],
  templateUrl: './image.component.html',
  styleUrl: './image.component.scss',
})
export class ImageComponent implements OnInit {
  @Input() id: string;
  @Output() loaded = new EventEmitter<void>();

  private cardsService = inject(CardsService);
  url: string;

  ngOnInit(): void {
    // Subscribe to the image URL observable
    this.cardsService.getImageUrl(this.id).subscribe((url) => {
      // Update URL to use absolute path
      this.url = `../../assets/card/original/${this.id}.bmp`
    });
  }

  onImageLoad(): void {
    this.loaded.emit();
  }

  private getAbsoluteImagePath(relativePath: string): string {
    // Remove the '../../' prefix and prepend with '/'
    return '/' + relativePath.replace('../../', '');
  }
}
