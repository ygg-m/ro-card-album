import monster_data from '@/data/monster_data.json';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDataItem } from '@/types/cardData';
import { Monster } from '@/types/monsterData';
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { InfoAcquiredFromComponent } from './info-acquired-from/info-acquired-from.component';
import { InfoDateAddedComponent } from './info-date-added/info-date-added.component';
import { InfoDescriptionComponent } from './info-description/info-description.component';
import { InfoDropFromComponent } from './info-drop-from/info-drop-from.component';
import { InfoEquipComponent } from './info-equip/info-equip.component';
import { InfoIdComponent } from './info-id/info-id.component';
import { InfoNamesComponent } from './info-names/info-names.component';
import { InfoSuffixPrefixComponent } from './info-suffix-prefix/info-suffix-prefix.component';
import { InfoTypeComponent } from './info-type/info-type.component';

@Component({
  selector: 'app-card-info',
  standalone: true,
  imports: [
    CommonModule,
    TooltipDirective,
    InfoAcquiredFromComponent,
    InfoDateAddedComponent,
    InfoDescriptionComponent,
    InfoDropFromComponent,
    InfoEquipComponent,
    InfoIdComponent,
    InfoNamesComponent,
    InfoSuffixPrefixComponent,
    InfoTypeComponent,
  ],
  templateUrl: './card-info.component.html',
  styleUrl: './card-info.component.scss',
})
export class CardInfoComponent implements OnInit {
  // Injects
  // Inputs
  @Input() width: number;
  @Input() height: number;
  @Input() radius: number;
  @Input() data: CardDataItem;
  @Input() flex: string;
  // Variables
  monsters: Monster[];

  // Implementations
  ngOnInit(): void {
    this.monsters = this.data.dropFrom.map((id) => monster_data[id]);
  }

  // Functions
}
