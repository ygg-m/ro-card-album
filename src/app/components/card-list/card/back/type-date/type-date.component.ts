import { TooltipDirective } from '@/directives/tooltip.directive';
import { MonthYearFormatPipe } from '@/pipes/monthYearFormat.pipe';
import { CardDataItem } from '@/types/cardData';
import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-type-date',
  standalone: true,
  imports: [MonthYearFormatPipe, TooltipDirective],
  templateUrl: './type-date.component.html',
  styleUrl: './type-date.component.scss',
})
export class TypeDateComponent implements OnInit {
  @Input() data: CardDataItem;

  dateAdded: string;

  ngOnInit(): void {
    this.dateAdded = new Date(this.data.dateAdded).toLocaleDateString('en-GB');
  }
}
