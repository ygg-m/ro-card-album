import { Component } from '@angular/core';
import { NavbarComponent } from './navbar/navbar.component';
import { SettingsComponent } from './settings/settings.component';
import { TitleComponent } from './title.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [NavbarComponent, SettingsComponent, TitleComponent],
  template: `
    <p>
      <app-navbar />
      <app-settings />
      <ng-content />
    </p>
  `,
  styles: [
    `
      :host {
        display: block;

        color: var(--white);
        background: var(--bg);
        box-shadow: var(--bg-shadow-inset);
      }
    `,
  ],
})
export class LayoutComponent {}
