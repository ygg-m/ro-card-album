import { TogglesComponent } from '@/components/navibar/menu/toggles/toggles.component';
import { SettingsService } from '@/services/settings.service';
import { ThemeService } from '@/services/theme.service';
import { Component, inject } from '@angular/core';
import { BtnComponent } from './btn/btn.component';
import { ThemeSelectorComponent } from './theme-selector/theme-selector.component';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [BtnComponent, ThemeSelectorComponent, TogglesComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent {
  setting = inject(SettingsService);
  theme = inject(ThemeService);

  toggleMenu() {
    this.setting.toggle('menu');
  }
}
