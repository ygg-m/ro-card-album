import { SettingsService } from '@/services/settings.service';
import { ThemeService } from '@/services/theme.service';
import { Component, inject, Input, signal } from '@angular/core';
import { BtnComponent } from './btn/btn.component';
import { ThemeSelectorComponent } from './theme-selector/theme-selector.component';

@Component({
  selector: 'app-theme-selector',
  standalone: true,
  imports: [],
  template: `

  `,
})
export class ThemeSelector {
  theme = inject(ThemeService);
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [BtnComponent, ThemeSelectorComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent {
  setting = inject(SettingsService);
  theme = inject(ThemeService);

  toggleMenu() {
    this.setting.toggleMenu();
  }
}
