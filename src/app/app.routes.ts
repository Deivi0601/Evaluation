import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { loginGuard } from './guards/login.guard';

export const routes: Routes = [
  {
    path: 'catalog',
    loadChildren: () =>
      import('./pages/public/catalog/catalog.routes').then((m) => m.CATALOG_ROUTES),
  },
  {
    path: 'example',
    loadComponent: () =>
      import('./shared/components/example/example.component').then((m) => m.ExampleComponent),
  },
  {
    path: 'admin',
    loadChildren: () =>
      import('./pages/private/admin.routes').then((m) => m.ADMIN_ROUTES),
    canActivate: [authGuard],
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/private/auth/login/login.component').then((m) => m.LoginComponent),
    canActivate: [loginGuard],
  },
  { path: '', redirectTo: '/catalog', pathMatch: 'full' },
  { path: '**', redirectTo: '/catalog' },
];
