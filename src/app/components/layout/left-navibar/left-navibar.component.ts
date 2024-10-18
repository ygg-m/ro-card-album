import { SettingsService } from '@/services/settings.service';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { CommonModule } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  inject,
  Input,
} from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { ModalComponent } from '../modal/modal.component';
import { FooterComponent } from './footer/footer.component';
import { RadiusComponent } from './radius/radius.component';
import { ToggleComponent } from './toggle/toggle.component';
import { SliderNavigationOpacityComponent } from "./slider-navigation-opacity/slider-navigation-opacity.component";
import { ToggleCustomCardDesignComponent } from "./settings/toggle-custom-card-design/toggle-custom-card-design.component";
import { IconComponent } from "../../icon/icon.component";

@Component({
  selector: 'app-left-navibar',
  standalone: true,
  imports: [
    ToggleComponent,
    RadiusComponent,
    FooterComponent,
    RouterLink,
    RouterLinkActive,
    ModalComponent,
    CommonModule,
    SliderNavigationOpacityComponent,
    ToggleCustomCardDesignComponent,
    IconComponent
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
      transition('open => closed', [animate('0.2s')]),
      transition('closed => open', [animate('0.1s')]),
    ]),
  ],
})
export class LeftNavibarComponent {
  router = inject(Router);
  @Input() menuOpen: boolean;
  settOpen: boolean = false;
  setting = inject(SettingsService);
  navigation: string;
  isDarkTheme: boolean = false;

  settingsGroups = [
    {
      title: 'Visibility',
      icon: 'visibility',
      expanded: false,
      type: 'toggle',
      value: 'customCardDesign',
      label: 'Custom Card Design',
    },
    {
      title: 'Upscale',
      icon: 'fullscreen',
      expanded: false,
      type: 'slider',
      value: 1,
      min: 1,
      max: 4,
      step: 1,
      label: 'Upscale Factor',
    },
    {
      title: 'Slider',
      icon: 'tune',
      expanded: false,
      type: 'slider',
      value: 0,
      min: 0,
      max: 1,
      step: 0.05,
      label: 'Custom Slider',
    },
    {
      title: 'Theme',
      icon: 'palette',
      expanded: false,
      type: 'theme',
    },
  ];

  constructor() {
    this.router.events.subscribe((event) => {
      event instanceof NavigationEnd ? (this.navigation = event.url) : null;
    });
  }

  toggleGroup(index: number) {
    this.settingsGroups[index].expanded = !this.settingsGroups[index].expanded;
  }

  toggleSetting() {
    this.setting.toggle('settings');
  }

  closeSettings() {
    this.setting.toggleToFalse('settings');
  }

  toggleTheme() {
    this.isDarkTheme = !this.isDarkTheme;
    // Implement theme change logic here
  }
}
