import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { BtnMenuComponent } from './btn-menu/btn-menu.component';
import { TitleComponent } from './title/title.component';

@Component({
  selector: 'app-top-navibar',
  standalone: true,
  imports: [TitleComponent, BtnMenuComponent],
  templateUrl: './top-navibar.component.html',
  styleUrl: './top-navibar.component.scss',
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
export class TopNavibarComponent {
  @Input() menuOpen: boolean;
  @Output() toggleMenuEvent = new EventEmitter<string>();

  toggleMenu(opt?: string) {
    this.toggleMenuEvent.emit(opt);
  }
}
