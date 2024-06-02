import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Component, Input } from '@angular/core';
import { FooterComponent } from './footer/footer.component';
import { RadiusComponent } from './radius/radius.component';
import { ToggleComponent } from './toggle/toggle.component';

@Component({
  selector: 'app-left-navibar',
  standalone: true,
  imports: [ToggleComponent, RadiusComponent, FooterComponent],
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
  ],
})
export class LeftNavibarComponent {
  @Input() menuOpen: boolean;
}
