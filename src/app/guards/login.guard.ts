import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JwtService } from '../auth/jwt.service';

/**
 * Guard for login page that redirects authenticated users to the catalog
 */
export const loginGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const jwtService = inject(JwtService);
  
  const token = jwtService.getToken();
  
  // If no token, allow access to login
  if (!token) {
    return true;
  }
  
  // If token is expired, allow access to login
  if (jwtService.isTokenExpired(token)) {
    jwtService.removeToken();
    return true;
  }
  
  // If valid token exists, redirect to catalog
  return router.createUrlTree(['/admin']);
};
