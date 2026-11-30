import { DivinePrideComponent } from '@/components/divine-pride/divine-pride.component';
import { CardDescriptionParserPipe } from '@/pipes/card-description-parser.pipe';
import { CardsService } from '@/services/cards.service';
import { CardDataItem } from '@/types/cardData';
import { Monster } from '@/types/monsterData';
import { Component, inject, Input } from '@angular/core';

@Component({
  selector: 'app-card-info',
  standalone: true,
  imports: [DivinePrideComponent, CardDescriptionParserPipe],
  templateUrl: './card-info.component.html',
})
export class CardInfoComponent {
  @Input() data: CardDataItem;
  cards = inject(CardsService);
  monster_list: Monster[] = this.cards.getMonsterListInfo();
  main_monster: Monster = this.monster_list[0];
}
