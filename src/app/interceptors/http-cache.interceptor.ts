import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
  HttpHeaders,
  HttpEventType,
  HttpParams,
  HTTP_INTERCEPTORS,
} from '@angular/common/http';
import { Observable, of, throwError, timer } from 'rxjs';
import {
  catchError,
  switchMap,
  retryWhen,
  mergeMap,
  tap,
  takeUntil,
  finalize,
} from 'rxjs/operators';
import { Router } from '@angular/router';

interface CacheEntry {
  response: any;
  expires: number;
}

@Injectable()
export class HttpCacheInterceptor implements HttpInterceptor {
  private cache = new Map<string, CacheEntry>();
  private readonly CACHE_DURATION = 300000; // 5 minutes
  private maxRetryAttempts = 3;
  private retryDelay = 1000; // 1 second
  private pendingRequests = new Map<string, Observable<HttpEvent<any>>>();
  private cancelRequests = new Map<string, () => void>();

  constructor(private router: Router) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Skip cache for non-GET requests
    if (request.method !== 'GET') {
      return this.handleRequestWithRetryAndAuth(request, next);
    }

    const cacheKey = this.createCacheKey(request);
    const cachedResponse = this.cache.get(cacheKey);
    const now = Date.now();

    // Return cached response if valid
    if (cachedResponse && cachedResponse.expires > now) {
      return of(cachedResponse.response);
    }

    // Check for pending request
    if (this.pendingRequests.has(cacheKey)) {
      return this.pendingRequests.get(cacheKey)!;
    }

    // Handle request with retry and auth
    const request$ = this.handleRequestWithRetryAndAuth(request, next).pipe(
      tap((event) => {
        if (event.type === HttpEventType.Response) {
          // Cache successful responses
          this.cache.set(cacheKey, {
            response: event,
            expires: now + this.CACHE_DURATION,
          });
        }
      }),
      finalize(() => {
        this.pendingRequests.delete(cacheKey);
      })
    );

    this.pendingRequests.set(cacheKey, request$);
    return request$;
  }

  private handleRequestWithRetryAndAuth(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Add auth token if not present
    let authRequest = this.addAuthHeader(request);

    // Create a cancel token
    const cancelToken = Symbol('cancelToken');

    return new Observable<HttpEvent<any>>((subscriber) => {
      // Store cancel function
      this.cancelRequests.set(cancelToken.toString(), () => {
        subscriber.complete();
      });

      return next
        .handle(authRequest)
        .pipe(
          // Handle 401 Unauthorized
          catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
              // Redirect to login or refresh token logic here
              this.router.navigate(['/auth/login']);
              return throwError(() => error);
            }
            return throwError(() => error);
          })
          // // Retry logic
          // retryWhen(errors => errors.pipe(
          //   mergeMap((error, i) => {
          //     const retryAttempt = i + 1;

          //     // Don't retry for 4xx errors except 408, 429
          //     if (error.status >= 400 && error.status < 500 &&
          //         error.status !== 408 && error.status !== 429) {
          //       return throwError(() => error);
          //     }

          //     // Maximum retry attempts reached
          //     if (retryAttempt > this.maxRetryAttempts) {
          //       return throwError(() => error);
          //     }

          //     // Exponential backoff
          //     const delay = Math.min(
          //       this.retryDelay * Math.pow(2, retryAttempt - 1) +
          //       Math.random() * 1000, // Add jitter
          //       30000 // Max 30 seconds
          //     );

          //     console.log(`Retry ${retryAttempt} after ${delay}ms for ${request.url}`);
          //     return timer(delay);
          //   })
          // ))
        )
        .subscribe(subscriber);
    }).pipe(
      finalize(() => {
        // Clean up cancel token
        this.cancelRequests.delete(cancelToken.toString());
      })
    );
  }

  private addAuthHeader(request: HttpRequest<any>): HttpRequest<any> {
    // Skip if it's a request to exclude from auth
    if (request.headers.has('skip-auth')) {
      return request.clone({
        headers: request.headers.delete('skip-auth'),
      });
    }

    const token = localStorage.getItem('access_token');
    if (token && !request.headers.has('Authorization')) {
      return request.clone({
        headers: request.headers.set('Authorization', `Bearer ${token}`),
      });
    }
    return request;
  }

  private createCacheKey(request: HttpRequest<any>): string {
    // Create a unique key based on URL and params
    const params = request.params.toString();
    return `${request.urlWithParams}?${params}`;
  }

  // Public method to cancel pending requests
  public cancelPendingRequests(): void {
    this.pendingRequests.clear();
    this.cancelRequests.forEach((cancel) => cancel());
    this.cancelRequests.clear();
  }

  // Public method to clear cache
  public clearCache(): void {
    this.cache.clear();
  }

  // Public method to get cached data
  public getFromCache<T>(url: string, params?: HttpParams): T | null {
    const key = params ? `${url}?${params.toString()}` : url;
    const cached = this.cache.get(key);
    return cached ? cached.response : null;
  }
}

// Export the interceptor provider
export const HTTP_CACHE_INTERCEPTOR_PROVIDER = {
  provide: HTTP_INTERCEPTORS,
  useClass: HttpCacheInterceptor,
  multi: true,
};
