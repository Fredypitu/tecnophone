import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, from, switchMap, catchError } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private authService: AuthService) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // No agregar token a requests específicos
    if (this.shouldSkipToken(request.url)) {
      return next.handle(request);
    }

    // Agregar token de Firebase si está disponible
    return from(this.authService.getFirebaseToken()).pipe(
      switchMap(token => {
        if (token) {
          request = this.addTokenToRequest(request, token);
        }
        return next.handle(request);
      }),
      catchError((error: HttpErrorResponse) => {
        // Si es error 401, hacer logout
        if (error.status === 401) {
          console.log('Unauthorized request, logging out...');
          this.authService.logout();
        }
        
        return throwError(() => error);
      })
    );
  }

  private shouldSkipToken(url: string): boolean {
    const skipUrls = [
      '/api/Auth/validate',
      '/health'
    ];
    
    return skipUrls.some(skipUrl => url.includes(skipUrl));
  }

  private addTokenToRequest(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
}