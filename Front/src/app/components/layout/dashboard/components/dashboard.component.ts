import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from 'src/app/services/auth/auth.service';
import { NotificationService } from 'src/app/services/notification/notification.service';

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
    private notificationService: NotificationService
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

  private loadDashboardStats(): void {
    // Aquí puedes cargar estadísticas reales desde tus servicios
    // Por ahora usamos valores simulados
    this.totalClientes = 0; // Conectar con ClienteService
    this.totalOrdenes = 0;  // Conectar con OrdenService
  }

  verReportes(): void {
    this.notificationService.showInfo('Función de reportes próximamente', 'Información');
  }

  configuracion(): void {
    this.notificationService.showInfo('Configuración próximamente', 'Información');
  }
}