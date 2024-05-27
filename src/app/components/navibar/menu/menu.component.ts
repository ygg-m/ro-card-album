import { Component, Input } from '@angular/core';
import { BtnComponent } from './btn/btn.component';
import { ThemeSelectorComponent } from './theme-selector/theme-selector.component';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [BtnComponent, ThemeSelectorComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent {
  @Input() menuOpen: boolean = false;
}
