import { TooltipDirective } from '@/directives/tooltip.directive';
import { SettingsService } from '@/services/settings.service';
import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from "../../icon/icon.component";

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule, TooltipDirective, IconComponent],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
})
export class PaginationComponent implements OnChanges {
  @Input() currentPage: number;
  @Input() itemsPerPage: number;
  @Input() totalItems: number;
  @Input() cardsShowing: number;

  settings = inject(SettingsService);

  @Output() pageChange = new EventEmitter<string | number>();

  pageInput: number;

  ngOnChanges(): void {
    this.pageInput = this.currentPage + 1;
  }

  get startItem(): number {
    return this.currentPage * this.itemsPerPage + 1;
  }

  get endItem(): number {
    return this.currentPage * this.itemsPerPage + this.cardsShowing;
  }

  changePage(action: string | number) {
    this.pageChange.emit(action);
  }

  onPageInputChange() {
    let page = this.pageInput - 1;
    if (page < 0) {
      page = 0;
    } else if (page > this.totalPages() - 1) {
      page = this.totalPages() - 1;
    }

    this.pageChange.emit(page);
  }

  totalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }
}
