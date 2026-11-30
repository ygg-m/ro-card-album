import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'complete-album',
  },
  {
    path: 'card/:id',
    loadComponent: () =>
      import('./pages/card-full/card-full.component').then(
        (c) => c.CardFullComponent,
      ),
  },
  {
    path: 'complete-album',
    loadComponent: () =>
      import('./pages/complete/complete.component').then(
        (c) => c.CompleteComponent,
      ),
    title: 'RO Card Album - Complete',
    children: [
      {
        path: ':id',
        loadComponent: () =>
          import('./pages/card-full/card-full.component').then(
            (c) => c.CardFullComponent,
          ),
      },
    ],
  },
  {
    path: 'your-album',
    loadComponent: () =>
      import('./pages/favorites/favorites.component').then(
        (c) => c.FavoritesComponent,
      ),
    title: 'RO Card Album - Favorites',
  },
  {
    path: 'random',
    loadComponent: () =>
      import('./pages/random/random.component').then((c) => c.RandomComponent),
    title: 'RO Card Album - Random',
  },
  {
    path: 'memory-game',
    loadComponent: () =>
      import('./pages/memory-game/memory-game.component').then(
        (c) => c.MemoryGameComponent,
      ),
    title: 'RO Card Album - Memory Game',
  },
  { path: '**', pathMatch: 'full', redirectTo: 'complete' },
];
