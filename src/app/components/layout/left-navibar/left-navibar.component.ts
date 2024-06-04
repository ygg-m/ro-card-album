import { SettingsService } from '@/services/settings.service';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Component, inject, Input } from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { FooterComponent } from './footer/footer.component';
import { RadiusComponent } from './radius/radius.component';
import { SearchComponent } from './search/search.component';
import { ToggleComponent } from './toggle/toggle.component';

@Component({
  selector: 'app-left-navibar',
  standalone: true,
  imports: [
    ToggleComponent,
    RadiusComponent,
    FooterComponent,
    SearchComponent,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './left-navibar.component.html',
  styleUrl: './left-navibar.component.scss',
  animations: [
    trigger('sidebar', [
      state(
        'open',
        style({
          transform: 'translate(0px)',
        }),
      ),
      state(
        'closed',
        style({
          transform: 'translate(-240px)',
        }),
      ),
      transition('open => closed', [animate('0.4s')]),
      transition('closed => open', [animate('0.2s')]),
    ]),
    trigger('settings', [
      state(
        'open',
        style({
          height: 528,
          transform: 'translateY(0px)',
        }),
      ),
      state(
        'closed',
        style({
          height: 0,
          transform: 'translateY(-528px)',
        }),
      ),
      transition('open => closed', [animate('0.4s')]),
      transition('closed => open', [animate('0.2s')]),
    ]),
  ],
})
export class LeftNavibarComponent {
  router = inject(Router);
  @Input() menuOpen: boolean;
  settOpen: boolean = false;
  setting = inject(SettingsService);
  navigation: string;

  constructor() {
    this.router.events.subscribe((event) => {
      event instanceof NavigationEnd ? (this.navigation = event.url) : null;
    });
  }

  toggleSetting() {
    this.setting.toggle('sett_open');
  }
}
