import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JwtService } from '../auth/jwt.service';

/**
 * Guard para proteger rutas que requieren autenticación
 */
export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const jwtService = inject(JwtService);

  const token = jwtService.getToken();

  // Si no hay token, redirigir al login
  if (!token) {
    return router.navigate(['/login']);
  }

  // Si el token está expirado, redirigir al login
  if (jwtService.isTokenExpired(token)) {
    jwtService.removeToken();
    return router.navigate(['/login']);
  }

  // Si el token es válido pero el usuario no está inicializado, inicializarlo
  try {
    return true;
  } catch (error) {
    jwtService.removeToken();
    return router.navigate(['/login']);
  }
};
