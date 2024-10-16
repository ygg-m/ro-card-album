import monster_data from '@/data/monster_data.json';
import { TooltipDirective } from '@/directives/tooltip.directive';
import { CardDataItem } from '@/types/cardData';
import { Monster } from '@/types/monsterData';
import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  Input,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-card-info',
  standalone: true,
  imports: [CommonModule, TooltipDirective],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './card-info.component.html',
  styleUrl: './card-info.component.scss',
})
export class CardInfoComponent implements OnInit {
  // Injects
  sanitizer = inject(DomSanitizer);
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
    console.log(this.monsters);
  }

  // Functions
  getDescriptionHTML(): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.data.htmlDescription);
  }
}
