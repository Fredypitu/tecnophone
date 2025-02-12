import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        debugger;
        let errorMessage = 'Ocurrió un error inesperado';
        let errorType = 'ERROR_DESCONOCIDO';

        if (error.status === 400 && error.error) {
          errorMessage = error.error.message || errorMessage;
          errorType = error.error.errorType || errorType;
        }

        return throwError(() => ({
          message: errorMessage,
          type: errorType,
        }));
      })
    );
  }
}