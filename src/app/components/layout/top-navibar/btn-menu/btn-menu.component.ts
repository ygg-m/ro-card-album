import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-btn-menu',
  standalone: true,
  imports: [],
  templateUrl: './btn-menu.component.html',
  styleUrl: './btn-menu.component.scss',
})
export class BtnMenuComponent {
  @Input() menuOpen: boolean;
  @Output() toggleMenuEvent = new EventEmitter<string>();

  toggleMenu(opt?: string) {
    this.toggleMenuEvent.emit(opt);
  }
}
