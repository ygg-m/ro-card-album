import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import { Component, HostBinding, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-title',
  standalone: true,
  imports: [CommonModule, TooltipDirective],
  templateUrl: './title.component.html',
  styleUrl: './title.component.scss',
})
export class TitleComponent implements OnInit {
  @Input() data: CardDataItem;
  @Input() show: 'front' | 'back';
  cardName: string;

  @HostBinding('class.is-front')
  get isFront() {
    return this.show === 'front';
  }

  @HostBinding('class.is-back')
  get isBack() {
    return this.show === 'back';
  }

  formatName(name: string): string {
    return name.replace('Card', '').replace('カード', '').replace('카드', '');
  }

  ngOnInit(): void {
    this.cardName = this.formatName(this.data.name);
  }

  shrinkName(): string {
    return 'shrink';
  }

  shrinkId(): string {
    const length = this.data.name.length;
    const style: 'shrink' | 'heavy-shrink' =
      length >= 20 && length <= 25 ? 'shrink' : 'heavy-shrink';

    return style;
  }
}
