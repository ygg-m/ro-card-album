import { Component } from '@angular/core';

import { CardListComponent } from '@/components/card-list/card-list.component';
import { FooterComponent } from '@/components/footer/footer.component';
import { NavibarComponent } from '@/components/navibar/navibar.component';
import { TabsComponent } from '@/components/tabs/tabs.component';
import { RouterOutlet } from '@angular/router';
import { OldComponent } from './old/old.component';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [
    OldComponent,
    NavibarComponent,
    CardListComponent,
    FooterComponent,
    TabsComponent,
    CardListComponent,
  ],
  templateUrl: './main.component.html',
})
export class MainComponent {}
