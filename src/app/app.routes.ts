import { Routes } from '@angular/router';

import { OverviewComponent } from './overview/overview.component';

export const routes: Routes = [
  {
    path: '',
    component: OverviewComponent,
    title: 'Flimmerkiste'
  },
  {
    path: 'games',
    loadComponent: () => import('./games/games.component').then(m => m.GamesComponent),
    title: 'Games | Flimmerkiste'
  },
  {
    path: ':name',
    loadChildren: () => import('./content/content.routes').then(m => m.contentRoutes)
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found.component').then(m => m.NotFoundComponent),
    title: 'Seite nicht gefunden | Flimmerkiste'
  }
];
