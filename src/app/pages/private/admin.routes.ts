import { Routes } from '@angular/router';
import { authGuard } from '../../guards/auth.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full'
  },
  {
    path: 'products',
    loadComponent: () => 
      import('./products/products.component').then(m => m.ProductsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'categories',
    loadComponent: () => 
      import('./categories/categories.component').then(m => m.CategoriesComponent),
    canActivate: [authGuard]
  }
];
