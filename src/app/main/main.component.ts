import { Component } from '@angular/core';

import { CardListComponent } from '@/components/card-list/card-list.component';
import { NavibarComponent } from '@/components/navibar/navibar.component';
import { OldComponent } from './old/old.component';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [OldComponent, NavibarComponent, CardListComponent],
  templateUrl: './main.component.html',
})
export class MainComponent {}
