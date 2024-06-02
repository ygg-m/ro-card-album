import { Routes } from '@angular/router';
import { CardListComponent } from './components/card-list/card-list.component';
import { MainComponent } from './main/main.component';

export const routes: Routes = [
  { path: '', component: MainComponent },
  { path: '**', component: MainComponent },
];
