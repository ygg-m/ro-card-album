import { IconComponent } from './icon.component';
import { LayoutComponent } from './layout.component';
import { NavbarComponent } from './navbar.component';
import { SettingsOptionComponent } from './setting-option.component';
import { SettingsComponent } from './settings.component';
import { TitleComponent } from './title.component';

export * from './icon.component';
export * from './layout.component';
export * from './navbar.component';
export * from './setting-option.component';
export * from './settings.component';
export * from './title.component';

export const SHARED_COMPONENTS = [IconComponent];

export const LAYOUT_COMPONENETS = [
  TitleComponent,
  LayoutComponent,
  NavbarComponent,
  SettingsOptionComponent,
  SettingsComponent,
];
