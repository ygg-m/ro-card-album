import { SettingsService } from '@/services/settings.service';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Component, inject, OnInit, Pipe, PipeTransform } from '@angular/core';
import { debounceTime, Subject, Subscription, takeUntil } from 'rxjs';

@Pipe({
  name: 'numberFormat',
  standalone: true,
})
export class NumberFormatPipe implements PipeTransform {
  transform(value: number): string {
    return value.toFixed(2);
  }
}

@Component({
  selector: 'app-slider-navigation-opacity',
  standalone: true,
  imports: [NumberFormatPipe],
  templateUrl: './slider-navigation-opacity.component.html',
  styleUrl: './slider-navigation-opacity.component.scss',
  animations: [
    trigger('tooltipState', [
      state(
        'hidden',
        style({
          opacity: 0,
        }),
      ),
      state(
        'visible',
        style({
          opacity: 1,
        }),
      ),
      transition('hidden <=> visible', animate('250ms ease-in-out')),
    ]),
  ],
})
export class SliderNavigationOpacityComponent implements OnInit {
  // Opacity Control
  currentOpacity: number = 0.1;
  currentOpacityText: string = '1%';
  subscription: Subscription;

  // Tooltip
  tooltipState: 'hidden' | 'visible' = 'hidden';
  private destroy$ = new Subject<void>();
  private tooltipTimer$ = new Subject<void>();

  settingsService = inject(SettingsService);

  ngOnInit() {
    this.subscription = this.settingsService.navigationOpacity$.subscribe(
      (opacity) => {
        this.currentOpacity = opacity;
      },
    );

    this.tooltipTimer$
      .pipe(debounceTime(500), takeUntil(this.destroy$))
      .subscribe(() => {
        this.tooltipState = 'hidden';
      });
  }

  onSliderChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    const opacity = parseFloat(value);
    this.settingsService.setNavigationOpacity(opacity);
    this.showTooltip();
  }

  showTooltip() {
    this.tooltipState = 'visible';
    this.tooltipTimer$.next();
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.destroy$.next();
    this.destroy$.complete();
  }
}
