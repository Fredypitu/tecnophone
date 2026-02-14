import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ClienteService } from 'src/app/services/cliente-service/cliente.service';
import { NotificationService } from 'src/app/services/notification/notification.service';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';
import { DataStateService } from 'src/app/services/data-state/data-state.service';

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
    private dataStateService: DataStateService
  ) {}
  
  ngOnInit(): void {
    this.userName = this.authService.displayName || 'Usuario';

    this.subscription.add(
      this.authService.currentUser$.subscribe(() => {
        this.userName = this.authService.displayName || 'Usuario';
      })
    );

    // Suscribirse a cambios en las estadísticas (reactivo)
    this.subscription.add(
      this.dataStateService.stats$.subscribe(stats => {
        this.totalClientes = stats.totalClientes;
        this.totalOrdenes = stats.totalOrdenes;
      })
    );

    // Cargar estadísticas (solo si no están en caché)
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
    // Si las estadísticas ya están cacheadas, no hacer nada
    if (this.dataStateService.isStatsCached()) {
      return;
    }

    try {
      // Cargar en paralelo sin bloquear la UI
      const [totalClientes, totalOrdenes] = await Promise.all([
        this.clienteService.getTotalClientes(),
        this.ordenService.getTotalOrdenes()
      ]);
      
      // Las estadísticas ya se actualizaron automáticamente vía los servicios
      // No es necesario hacer nada más aquí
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