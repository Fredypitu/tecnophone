import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { Router } from '@angular/router';
import { NotificationService } from '../services/notification/notification.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private notificationService: NotificationService,
    private router: Router
  ) { }

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      // Reintentar automáticamente para errores de red (excepto POST/PUT/DELETE)
      retry({
        count: request.method === 'GET' ? 2 : 0,
        delay: 1000
      }),
      catchError((error: HttpErrorResponse) => {
        this.handleError(error, request);
        
        // Mantener la estructura original para compatibilidad
        let errorMessage = 'Ocurrió un error inesperado';
        let errorType = 'ERROR_DESCONOCIDO';

        if (error.status === 400 && error.error) {
          errorMessage = error.error.message || errorMessage;
          errorType = error.error.errorType || errorType;
        }

        return throwError(() => ({
          message: errorMessage,
          type: errorType,
          originalError: error
        }));
      })
    );
  }

  private handleError(error: HttpErrorResponse, req: HttpRequest<any>): void {
    // No mostrar notificaciones para ciertas URLs
    const skipNotification = req.headers.has('X-Skip-Error-Notification') || 
                            req.url.includes('auth/check') ||
                            req.url.includes('health');

    if (skipNotification) {
      return;
    }

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente (red, etc.)
      this.notificationService.connectionError();
    } else {
      // Error del lado del servidor
      this.handleServerError(error);
    }
  }

  private handleServerError(error: HttpErrorResponse): void {
    switch (error.status) {
      case 400:
        this.handle400Error(error);
        break;
      case 401:
        this.handle401Error();
        break;
      case 403:
        this.notificationService.showError(
          'No tiene permisos para realizar esta acción',
          'Acceso Denegado'
        );
        break;
      case 404:
        this.notificationService.showError(
          'El recurso solicitado no fue encontrado',
          'No Encontrado'
        );
        break;
      case 409:
        this.notificationService.showError(
          'Ya existe un registro con estos datos',
          'Conflicto'
        );
        break;
      case 422:
        this.handle422Error(error);
        break;
      case 500:
        this.notificationService.showError(
          'Error interno del servidor. Intente nuevamente más tarde.',
          'Error del Servidor'
        );
        break;
      case 503:
        this.notificationService.showError(
          'El servicio no está disponible temporalmente',
          'Servicio No Disponible'
        );
        break;
      default:
        this.notificationService.showError(
          `Error inesperado (${error.status}). Contacte al administrador.`,
          'Error'
        );
    }
  }

  private handle400Error(error: HttpErrorResponse): void {
    if (error.error?.message) {
      this.notificationService.validationError(error.error.message);
    } else if (error.error?.errors) {
      // Manejar errores de validación de ASP.NET Core
      const validationErrors = Object.values(error.error.errors).flat();
      const errorMessage = validationErrors.join('<br>');
      this.notificationService.validationError(errorMessage);
    } else {
      this.notificationService.validationError('Los datos enviados no son válidos');
    }
  }

  private handle401Error(): void {
    this.notificationService.showError(
      'Su sesión ha expirado. Por favor, inicie sesión nuevamente.',
      'Sesión Expirada'
    );
    
    // Redirigir al login después de un breve delay
    setTimeout(() => {
      this.router.navigate(['/login']);
    }, 2000);
  }

  private handle422Error(error: HttpErrorResponse): void {
    if (error.error?.message) {
      this.notificationService.validationError(error.error.message);
    } else {
      this.notificationService.validationError('Los datos no pudieron ser procesados');
    }
  }
}