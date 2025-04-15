import { SettingsService } from '@/services/settings.service';
import { ThemeService } from '@/services/theme.service';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  Component,
  computed,
  HostListener,
  inject,
  OnInit,
  Signal,
} from '@angular/core';
import { IconComponent } from '../icon.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [IconComponent],
  animations: [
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
    trigger('themeSpin', [
      state('dark', style({ transform: 'rotate(0)' })),
      state('light', style({ transform: 'rotate(360deg)' })),
      transition('dark => light', [
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)'),
      ]),
      transition('light => dark', [
        animate('600ms cubic-bezier(0.4, 0, 0.2, 1)'),
      ]),
    ]),
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  pageIsScrolled = false;

  themeService = inject(ThemeService);
  settingsService = inject(SettingsService);

  isDrawerOpen: Signal<boolean> = computed(
    () => this.settingsService.visibilityConfig().menu,
  );

  currentTheme: Signal<string> = computed(() => this.themeService.theme());

  ngOnInit() {
    this.checkScrollPosition();
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.checkScrollPosition();
  }

  private checkScrollPosition() {
    const pageIsScrolled = window.scrollY !== 0;
    this.pageIsScrolled = pageIsScrolled;
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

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
}
