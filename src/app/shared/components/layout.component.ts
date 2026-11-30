import { Component } from '@angular/core';
import { NavbarComponent } from './navbar/navbar.component';
import { SettingsComponent } from './settings/settings.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [NavbarComponent, SettingsComponent],
  template: `
    <app-navbar />
    <app-settings />
    <ng-content />
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: calc(100vh);

        color: var(--white);
        background: var(--bg);
        box-shadow: var(--bg-shadow-inset);
      }
    `,
  ],
})
export class LayoutComponent {}
