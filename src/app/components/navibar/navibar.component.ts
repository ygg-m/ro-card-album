import { CardsService } from '@/services/new-cards.service';
import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { LogoComponent } from './logo/logo.component';
import { BtnComponent } from './menu/btn/btn.component';
import { MenuComponent } from './menu/menu.component';
import { SearchComponent } from './search/search.component';

@Component({
  selector: 'app-navibar',
  standalone: true,
  imports: [
    CommonModule,
    MenuComponent,
    LogoComponent,
    SearchComponent,
    BtnComponent,
  ],
  templateUrl: './navibar.component.html',
})
export class NavibarComponent {
  setting = inject(SettingsService);
  cards = inject(CardsService);

  toggleMenu() {
    this.setting.toggleMenu();
  }
}
