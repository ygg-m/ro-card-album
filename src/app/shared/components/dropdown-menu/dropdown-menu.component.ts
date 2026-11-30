import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../components/icon/icon.component';

interface Option {
  id: string;
  label: string;
}

@Component({
  selector: 'app-dropdown-menu',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './dropdown-menu.component.html',
  styleUrl: './dropdown-menu.component.scss',
})
export class DropdownMenuComponent implements OnInit {
  /** Icon rendered in the button */
  @Input() iconId!: string;

  /** Full list of { id, label } from album-options.ts */
  @Input() options: Option[] = [];

  /** true = multi-select checkboxes, false = single select */
  @Input() multiple = false;

  /** (optional) to scope multiple menus on page */
  @Input() dropdownId?: string;

  /** seed selections purely as IDs */
  @Input() initialSelected: string[] = [];

  /** always emits back an array of IDs */
  @Output() selectionChange = new EventEmitter<string[]>();

  isOpen = false;
  private selectedIds = new Set<string>();

  ngOnInit(): void {
    // initialize selection
    this.initialSelected.forEach((id) => this.selectedIds.add(id));
  }

  toggle(event: MouseEvent) {
    event.stopPropagation();
    this.isOpen = !this.isOpen;
  }

  select(id: string) {
    if (this.multiple) {
      if (id === '__select_all__') {
        // toggle all-minus-select-all
        const all = this.options
          .filter((o) => o.id !== '__select_all__')
          .map((o) => o.id);
        const allSel = all.every((i) => this.selectedIds.has(i));
        this.selectedIds.clear();
        if (!allSel) all.forEach((i) => this.selectedIds.add(i));
      } else {
        this.selectedIds.has(id)
          ? this.selectedIds.delete(id)
          : this.selectedIds.add(id);
      }
    } else {
      // single-select: clear then set, and close dropdown
      this.selectedIds.clear();
      this.selectedIds.add(id);
      this.isOpen = false;
    }

    // emit updated ID list
    this.selectionChange.emit(Array.from(this.selectedIds));
  }

  isSelected(id: string): boolean {
    return this.selectedIds.has(id);
  }

  getLabel(opt: Option): string {
    if (opt.id === '__select_all__') {
      const all = this.options
        .filter((o) => o.id !== '__select_all__')
        .map((o) => o.id);
      const allSel = all.every((i) => this.selectedIds.has(i));
      return allSel ? 'Deselect All' : 'Select All';
    }
    return opt.label;
  }

  @HostListener('document:click')
  onClickOutside() {
    this.isOpen = false;
  }
}
