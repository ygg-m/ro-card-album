import { SettingsService } from '@/services/settings.service';
import { ThemeService } from '@/services/theme.service';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { CommonModule } from '@angular/common';
import { Component, computed, inject, Signal } from '@angular/core';
import { IconComponent } from '../icon.component';
import { OptionComponent } from './components/option/option.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [IconComponent, OptionComponent, CommonModule],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  animations: [
    trigger('drawerAnimation', [
      state(
        'closed',
        style({
          transform: 'translateX(100%)',
        }),
      ),
      state(
        'open',
        style({
          transform: 'translateX(0)',
        }),
        {
          params: {
            bgOpacity: 0.3,
            borderOpacity: 0.9,
          },
        },
      ),
      transition('closed => open', animate('300ms ease-out')),
      transition('open => closed', animate('300ms ease-in')),
    ]),
    trigger('backdropAnimation', [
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
      transition('hidden => visible', animate('300ms ease-out')),
      transition('visible => hidden', animate('300ms ease-in')),
    ]),
    trigger('iconSpin', [
      state('closed', style({ transform: 'rotate(0)' })),
      state('open', style({ transform: 'rotate(360deg)' })),
      transition('closed => open', [
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)'),
      ]),
      transition('open => closed', [
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)'),
      ]),
    ]),
  ],
})
export class SettingsComponent {
  themeService = inject(ThemeService);
  settingsService = inject(SettingsService);

  isHovered = false;
  isDrawerOpen: Signal<boolean> = computed(
    () => this.settingsService.visibilityConfig().menu,
  );
  currentTheme = this.themeService.theme();

  constructor() {}

  // Custom Card Design
  customCardDesign: Signal<boolean> = computed(
    () => this.settingsService.visibilityConfig().customCardDesign,
  );
  toggleCustomCardDesign() {
    this.settingsService.visibilityConfig.update((current) => ({
      ...current,
      customCardDesign: !current.customCardDesign,
    }));
  }

  // Disable Card Flip
  disableFlip: Signal<boolean> = computed(
    () => this.settingsService.visibilityConfig().disableFlip,
  );
  toggleDisableFlip() {
    this.settingsService.visibilityConfig.update((current) => ({
      ...current,
      disableFlip: !this.disableFlip(),
    }));
  }

  // UI Background Opacity
  uiBackgroundOpacity: Signal<number> = computed(
    () => this.settingsService.styleConfig().uiBackgroundOpacity,
  );

  changeUiBackgroundOpacity(value: number) {
    this.settingsService.styleConfig.update((current) => ({
      ...current,
      uiBackgroundOpacity: value,
    }));

    this.uiBackgroundColor = `rgba(255, 255, 255, ${this.uiBackgroundOpacity() || 0.3})`;
  }

  uiBackgroundColor = `rgba(255, 255, 255, ${this.uiBackgroundOpacity() || 0.3})`;

  // Cards Per Page
  cardsPerPage: Signal<number> = computed(
    () => this.settingsService.visibilityConfig().cardsPerPage,
  );

  changeCardsPerPage(value?: number) {
    this.settingsService.visibilityConfig.update((current) => ({
      ...current,
      cardsPerPage: value ?? current.cardsPerPage,
    }));
  }

  //
  // visibilityConfig = this.settingsService.visibilityConfig();
  // number_of_card_per_page$ = 25;

  toggleDrawer() {
    this.settingsService.visibilityConfig.update((current) => ({
      ...current,
      menu: !current.menu,
    }));

    // Prevent body scroll when drawer is open
    if (this.isDrawerOpen()) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  }

  ngOnDestroy() {
    // Ensure body scroll is restored when component is destroyed
    document.body.style.overflow = 'auto';
  }
}
