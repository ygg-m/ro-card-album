import { CardDataItem } from '@/types/cardData';
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { DescriptionComponent } from '../description/description.component';
import { EquipPrefixComponent } from '../equip-prefix/equip-prefix.component';
import { TitleComponent } from '../title/title.component';
import { TypeDateComponent } from "./type-date/type-date.component";

@Component({
  selector: 'app-back',
  standalone: true,
  imports: [
    CommonModule,
    TitleComponent,
    EquipPrefixComponent,
    DescriptionComponent,
    TypeDateComponent
],
  templateUrl: './back.component.html',
  styleUrl: './back.component.scss',
})
export class BackComponent implements OnInit {
  @Input() data: CardDataItem;
  @Input() show: string;
  @Input() reveal: boolean;
  @Input() isHovered: boolean;

  ngOnInit(): void {}
}
