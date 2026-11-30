import { SettingsService } from '@/services/settings.service';
import { ThemeService } from '@/services/theme.service';
import { ViewportScroller } from '@angular/common';
import {
  Component,
  computed,
  HostListener,
  inject,
  OnInit,
  Signal,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [IconComponent, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  pageIsScrolled = false;

  viewportScroller: ViewportScroller = inject(ViewportScroller);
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
    const pageIsScrolled = window.scrollY !== 0;
    this.pageIsScrolled = pageIsScrolled;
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

  backToTop(): void {
    // scroll instantly
    // this.viewportScroller.scrollToPosition([0, 0]);

    // —or for a smooth scroll (native API)—
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
