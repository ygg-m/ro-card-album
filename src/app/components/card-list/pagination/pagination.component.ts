import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {
  @Input() pages_array: number[];
  @Input() currentPage: number;

  @Output() changePageEvent = new EventEmitter<string | number>();

  changePage(opt: string | number) {
    this.changePageEvent.emit(opt);
  }
}
