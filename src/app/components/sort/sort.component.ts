import { Component, EventEmitter, inject, Input, Output } from '@angular/core';

@Component({
  selector: 'app-sort',
  standalone: true,
  imports: [],
  templateUrl: './sort.component.html',
  styleUrl: './sort.component.scss',
})
export class SortComponent {
  @Input() active: string = 'default';
  @Output() sortEmitter = new EventEmitter<string>();

  sortAlbum(option: string) {
    this.active = option;
    this.sortEmitter.emit(option);
  }
}
