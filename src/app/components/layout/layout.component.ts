import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Component } from '@angular/core';
import { LeftNavibarComponent } from './left-navibar/left-navibar.component';
import { BtnMenuComponent } from './top-navibar/btn-menu/btn-menu.component';
import { TitleComponent } from './top-navibar/title/title.component';
import { TopNavibarComponent } from './top-navibar/top-navibar.component';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
  standalone: true,
  imports: [
    BtnMenuComponent,
    TitleComponent,
    LeftNavibarComponent,
    TopNavibarComponent,
  ],
  animations: [
    trigger('sidebar', [
      state(
        'open',
        style({
          marginLeft: '240px',
        }),
      ),
      state(
        'closed',
        style({
          marginLeft: '0px',
        }),
      ),
      transition('open => closed', [animate('0.2s')]),
      transition('closed => open', [animate('0.1s')]),
    ]),
  ],
})
export class LayoutComponent {
  menuOpen: boolean = true;

  toggle(opt?: string) {
    switch (opt) {
      case 'menu':
        this.menuOpen = !this.menuOpen;
    }
  }
}
