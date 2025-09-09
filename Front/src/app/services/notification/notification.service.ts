import { Injectable } from '@angular/core';
import { ToastrService } from 'ngx-toastr';

export interface NotificationConfig {
  title?: string;
  message: string;
  duration?: number;
  showCloseButton?: boolean;
  progressBar?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(private toastr: ToastrService) { }

  private getDefaultConfig(): any {
    return {
      timeOut: 5000,
      closeButton: true,
      progressBar: true,
      positionClass: 'toast-top-right',
      enableHtml: true
    };
  }

  success(config: NotificationConfig): void {
    const options = {
      ...this.getDefaultConfig(),
      timeOut: config.duration || 5000,
      closeButton: config.showCloseButton !== false,
      progressBar: config.progressBar !== false
    };

    this.toastr.success(config.message, config.title || 'Éxito', options);
  }

  error(config: NotificationConfig): void {
    const options = {
      ...this.getDefaultConfig(),
      timeOut: config.duration || 8000, // Más tiempo para errores
      closeButton: config.showCloseButton !== false,
      progressBar: config.progressBar !== false
    };

    this.toastr.error(config.message, config.title || 'Error', options);
  }

  warning(config: NotificationConfig): void {
    const options = {
      ...this.getDefaultConfig(),
      timeOut: config.duration || 6000,
      closeButton: config.showCloseButton !== false,
      progressBar: config.progressBar !== false
    };

    this.toastr.warning(config.message, config.title || 'Advertencia', options);
  }

  info(config: NotificationConfig): void {
    const options = {
      ...this.getDefaultConfig(),
      timeOut: config.duration || 5000,
      closeButton: config.showCloseButton !== false,
      progressBar: config.progressBar !== false
    };

    this.toastr.info(config.message, config.title || 'Información', options);
  }

  // Métodos de conveniencia para casos comunes
  showSuccess(message: string, title?: string): void {
    this.success({ message, title });
  }

  showError(message: string, title?: string): void {
    this.error({ message, title });
  }

  showWarning(message: string, title?: string): void {
    this.warning({ message, title });
  }

  showInfo(message: string, title?: string): void {
    this.info({ message, title });
  }

  // Notificaciones específicas del dominio
  clienteCreated(nombreCliente: string): void {
    this.success({
      title: 'Cliente Creado',
      message: `El cliente <strong>${nombreCliente}</strong> ha sido creado exitosamente`
    });
  }

  clienteUpdated(nombreCliente: string): void {
    this.success({
      title: 'Cliente Actualizado',
      message: `Los datos de <strong>${nombreCliente}</strong> han sido actualizados`
    });
  }

  clienteDeleted(nombreCliente: string): void {
    this.success({
      title: 'Cliente Eliminado',
      message: `El cliente <strong>${nombreCliente}</strong> ha sido eliminado`
    });
  }

  ordenCreated(ordenId: number): void {
    this.success({
      title: 'Orden Creada',
      message: `La orden de reparación #${ordenId} ha sido creada exitosamente`
    });
  }

  ordenUpdated(ordenId: number): void {
    this.success({
      title: 'Orden Actualizada',
      message: `La orden #${ordenId} ha sido actualizada`
    });
  }

  connectionError(): void {
    this.error({
      title: 'Error de Conexión',
      message: 'No se pudo conectar con el servidor. Verifique su conexión a internet.',
      duration: 10000
    });
  }

  validationError(message: string = 'Por favor, revise los datos ingresados'): void {
    this.warning({
      title: 'Datos Inválidos',
      message
    });
  }
}