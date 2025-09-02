import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpCacheInterceptor } from './interceptors/http-cache.interceptor';
import { provideZoneChangeDetection } from '@angular/core';
import { providersAuth } from './core/auth/domain/providers';
import { providersProducts } from './core/products/domain/providers';
import { providersCategories } from './core/categories/domain/providers';
import { providersProductImages } from './core/products/images/domain/providers';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }), 
    provideRouter(
      routes,
      withComponentInputBinding()
    ), 
    provideClientHydration(withEventReplay()),
    provideHttpClient(
      withInterceptorsFromDi()
    ),
    // Interceptors
    // {
    //   provide: HTTP_INTERCEPTORS,
    //   useClass: HttpCacheInterceptor,
    //   multi: true
    // },
    // Providers
    ...providersAuth,
    ...providersProducts,
    ...providersCategories,
    ...providersProductImages
  ]
};
