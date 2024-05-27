import { SettingsService } from '@/services/settings.service';
import { ThemeService } from '@/services/theme.service';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { LogoComponent } from './logo/logo.component';
import { MenuComponent } from './menu/menu.component';
import { SearchComponent } from './search/search.component';

@Component({
  selector: 'app-navibar',
  standalone: true,
  imports: [CommonModule, MenuComponent, LogoComponent, SearchComponent],
  templateUrl: './navibar.component.html',
})
export class NavibarComponent {
  theme = inject(ThemeService);
  setting = inject(SettingsService);

  changeTheme(str: string) {
    this.theme.changeTheme(str);
  }

  toggleMenu() {
    this.setting.toggleMenu();
  }
}
