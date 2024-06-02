import { Component } from '@angular/core';

import { CardListComponent } from '@/components/card-list/card-list.component';
import { NavComponent } from '@/components/nav/nav.component';
import { NavibarComponent } from '@/components/navibar/navibar.component';
import { TabsComponent } from '@/components/tabs/tabs.component';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    NavibarComponent,
    CardListComponent,
    TabsComponent,
    CardListComponent,
    NavComponent,
  ],
  templateUrl: './main.component.html',
})
export class MainComponent {}
