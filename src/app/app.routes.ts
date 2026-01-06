import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'diff',
    loadComponent: () => import('./diff/diff.component').then(m => m.DiffComponent)
  },
  { path: '', redirectTo: 'diff', pathMatch: 'full' }
];
