import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-sort',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sort.component.html',
  styleUrls: ['./sort.component.scss'],
})
export class SortComponent implements OnInit {
  @Input() set current(value: string) {
    this.activeSort$.next(value || 'default');
  }
  @Output() sortChange = new EventEmitter<string>();

  activeSort$ = new BehaviorSubject<string>('default');

  sortOptions = [
    { value: 'default', label: 'Default' },
    { value: 'id', label: 'ID Number' },
    { value: 'name', label: 'Name' },
    { value: 'dateAdded', label: 'Date Added' },
  ];

  ngOnInit() {
    this.activeSort$.subscribe((sort) => {
      this.sortChange.emit(sort);
    });
  }

  sortAlbum(option: string) {
    this.activeSort$.next(option);
  }
}
