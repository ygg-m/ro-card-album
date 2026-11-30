import { Directive, HostBinding, Input } from '@angular/core';

@Directive({
  selector: '[appCardTypeStyle]',
  standalone: true,
})
export class CardTypeStyleDirective {
  @Input('appCardTypeStyle') cardType: string;

  @HostBinding('class') get typeClass() {
    return this.cardType;
  }
}
