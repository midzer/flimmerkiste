import { Routes } from '@angular/router';

import { OverviewComponent } from './overview/overview.component';
import { ContentComponent } from './content/content.component';

export const routes: Routes = [
  {
    path: '',
    component: OverviewComponent,
    title: 'Flimmerkiste'
  },
  {
    path: ':name',
    component: ContentComponent
  }
];
