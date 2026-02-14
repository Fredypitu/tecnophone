import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ClienteService } from 'src/app/services/cliente-service/cliente.service';
import { NotificationService } from 'src/app/services/notification/notification.service';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  userName: string = '';
  totalClientes: number = 0;
  totalOrdenes: number = 0;
  private subscription = new Subscription();

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private clienteService: ClienteService,
    private ordenService: OrdenReparacionService,
  ) {}
  
  ngOnInit(): void {
    this.userName = this.authService.displayName || 'Usuario';

    this.subscription.add(
      this.authService.currentUser$.subscribe(() => {
        this.userName = this.authService.displayName || 'Usuario';
      })
    );

    // Simular carga de estadísticas (puedes conectar con servicios reales)
    this.loadDashboardStats();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  getCurrentTime(): string {
    return new Date().toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  private async loadDashboardStats(): Promise<void> {
    try {
      // Cargar total de clientes
      this.totalClientes = await this.clienteService.getTotalClientes();
      
      // Aquí cargas el total de órdenes cuando tengas el servicio
      this.totalOrdenes = await this.ordenService.getTotalOrdenes();
      
    } catch (error) {
      console.error('Error al cargar estadísticas del dashboard', error);
    }
  }

  verReportes(): void {
    this.notificationService.showInfo('Función de reportes próximamente', 'Información');
  }

  configuracion(): void {
    this.notificationService.showInfo('Configuración próximamente', 'Información');
  }
}