import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';
import { OrdenReparacion } from 'src/app/models/ordenReparacion';
// import { EditOrdenDialogComponent } from 'src/app/shared/edit-orden-dialog/edit-orden-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { NotificationService } from 'src/app/services/notification/notification.service';
import { LoadingService } from 'src/app/services/loading/loading.service';
import {
  APP_CONSTANTS,
  APP_UTILS,
} from 'src/app/shared/constants/app-constants';

@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './listar-ordenes.component.html',
  styleUrls: ['./listar-ordenes.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListarOrdenesComponent implements OnInit {
  ordenes: OrdenReparacion[] = [];
  searchForm: FormGroup;
  pageNumber = 1;
  pageSize = APP_CONSTANTS.PAGINATION.DEFAULT_PAGE_SIZE;
  totalRecords = 0;
  totalPages = 0;
  pageSizeOptions = APP_CONSTANTS.PAGINATION.PAGE_SIZE_OPTIONS;

  constructor(
    private ordenService: OrdenReparacionService,
    private dialog: MatDialog,
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private loadingService: LoadingService,
    private cdr: ChangeDetectorRef
  ) {
    this.searchForm = this.fb.group({
      searchTerm: [''],
      estadoFilter: ['']
    });
  }

  ngOnInit(): void {
    this.obtenerOrdenes();
    
    // Escuchar cambios en el campo de búsqueda
    this.searchForm
      .get('searchTerm')
      ?.valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => {
        this.pageNumber = 1;
        this.obtenerOrdenes();
      });
    
    // Escuchar cambios en el filtro de estado
    this.searchForm
      .get('estadoFilter')
      ?.valueChanges.pipe(distinctUntilChanged())
      .subscribe(() => {
        this.pageNumber = 1;
        this.obtenerOrdenes();
      });
  }

  async obtenerOrdenes(): Promise<void> {
    try {
      const searchTerm = this.searchForm.get('searchTerm')?.value?.trim() || '';

      const response = await this.loadingService.executeWithLoading(
        this.ordenService
          .getOrdenesPaginados(this.pageNumber, this.pageSize, searchTerm)
          .toPromise()
      );

      this.ordenes = response.data;
      this.totalRecords = response.totalRecords;
      this.totalPages = response.totalPages;
      this.cdr.markForCheck();
    } catch (error) {
      console.error('Error al cargar órdenes', error);
      // El ErrorInterceptor ya maneja la notificación de error
    }
  }

  openEditDialog(orden: OrdenReparacion): void {
    // Importar el componente de edición
    import('src/app/shared/edit-orden-dialog/edit-orden-dialog.component').then(({ EditOrdenDialogComponent }) => {
      const dialogRef = this.dialog.open(EditOrdenDialogComponent, {
        data: { orden },
        width: '800px',
        maxHeight: '90vh',
        disableClose: true,
      });

      dialogRef.afterClosed().subscribe(async (result) => {
        if (result) {
          try {
            // Si el estado cambió a "Reparado" (código 2) o "Entregado" (código 4) y no tiene fecha de egreso
            if ((result.estado === 2 || result.estado === 4) && !result.fechaEgreso) {
              result.fechaEgreso = new Date().toISOString().split('T')[0];
              this.notificationService.showInfo(
                'Se ha establecido automáticamente la fecha de egreso',
                'Información'
              );
            }
            
            await this.loadingService.executeWithLoading(
              this.ordenService
                .updateOrdenReparacion(
                  orden.ordenDeReparacionId,
                  result,
                  orden.tipoDeOrden
                )
                .toPromise()
            );

            this.notificationService.ordenUpdated(orden.ordenDeReparacionId);
            this.obtenerOrdenes();
          } catch (error) {
            console.error('Error al actualizar la orden:', error);
            // El ErrorInterceptor ya maneja la notificación
          }
        }
      });
    });
  }

  cambiarPagina(page: number): void {
    this.pageNumber = page;
    this.obtenerOrdenes();
  }

  cambiarTamanoPagina(event: any): void {
    const newSize = +(event.target as HTMLSelectElement).value;
    this.pageSize = newSize;
    this.pageNumber = 1; // Resetear a la primera página
    this.obtenerOrdenes();
  }

  // Método para trackBy en *ngFor (mejora performance)
  trackByOrdenId(_index: number, orden: OrdenReparacion): number {
    return orden.ordenDeReparacionId;
  }

  // Métodos de utilidad para el template
  getOrderTypeName(typeId: number): string {
    return APP_UTILS.getOrderTypeName(typeId);
  }

  getOrderStateName(stateId: number): string {
    return APP_UTILS.getOrderStateName(stateId);
  }

  formatPrice(price: any): string {
    const numPrice = typeof price === 'number' ? price : Number(price) || 0;
    return APP_UTILS.formatPrice(numPrice);
  }

  obtenerClaseEstado(estadoNombre: string): string {
    const clases: { [key: string]: string } = {
      'En reparación': 'en-reparacion',
      'En espera de repuesto': 'espera-repuesto',
      Arreglado: 'arreglado',
      'Sin solución': 'sin-solucion',
      Entregado: 'entregado',
    };

    return clases[estadoNombre] ?? '';
  }

  // Método para refrescar la lista
  refrescarLista(): void {
    this.pageNumber = 1;
    this.searchForm.get('searchTerm')?.setValue('');
    this.obtenerOrdenes();
    this.notificationService.showInfo('Lista actualizada', 'Información');
  }

  // Método para calcular el máximo de registros mostrados
  getMaxRecords(): number {
    return Math.min(this.pageNumber * this.pageSize, this.totalRecords);
  }



  // Virtual scrolling configuration
  readonly VIRTUAL_SCROLL_THRESHOLD = 50;
  readonly ITEM_HEIGHT = 80; // Altura estimada de cada fila (más alta por más contenido)

  get useVirtualScrolling(): boolean {
    return this.ordenes.length > this.VIRTUAL_SCROLL_THRESHOLD;
  }

  // Performance optimizations
  private _paginationCache = new Map<string, any>();

  getPaginationInfo(): { start: number; end: number; total: number } {
    const key = `${this.pageNumber}-${this.pageSize}-${this.totalRecords}`;
    
    if (this._paginationCache.has(key)) {
      return this._paginationCache.get(key);
    }

    const start = (this.pageNumber - 1) * this.pageSize + 1;
    const end = Math.min(this.pageNumber * this.pageSize, this.totalRecords);
    const result = { start, end, total: this.totalRecords };
    
    this._paginationCache.set(key, result);
    return result;
  }

  // Optimized date formatting
  readonly formatDate = (date: string): string => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-ES');
  };
  
  // === MÉTODOS PREMIUM ===
  getActiveOrders(): number {
    return this.ordenes.filter(orden => 
      orden.estadoNombre !== 'Entregado' && orden.estadoNombre !== 'Cancelado'
    ).length;
  }
  
  getDisplayRange(): { start: number; end: number } {
    const start = (this.pageNumber - 1) * this.pageSize + 1;
    const end = Math.min(this.pageNumber * this.pageSize, this.totalRecords);
    return { start, end };
  }
  
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;
    const halfRange = Math.floor(maxPagesToShow / 2);
    
    let startPage = Math.max(1, this.pageNumber - halfRange);
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }
  
  getPremiumStatusClass(estado: string): string {
    const statusMap: { [key: string]: string } = {
      'Pendiente': 'status-pending',
      'En Proceso': 'status-in-progress',
      'En Reparación': 'status-in-progress',
      'Completado': 'status-completed',
      'Arreglado': 'status-completed',
      'Entregado': 'status-delivered',
      'Cancelado': 'status-cancelled',
      'Sin Solución': 'status-cancelled'
    };
    return statusMap[estado] || 'status-pending';
  }
  
  getStatusIcon(estado: string): string {
    const iconMap: { [key: string]: string } = {
      'Pendiente': 'fas fa-clock',
      'En Proceso': 'fas fa-cog fa-spin',
      'En Reparación': 'fas fa-tools',
      'Completado': 'fas fa-check-circle',
      'Arreglado': 'fas fa-check-circle',
      'Entregado': 'fas fa-box',
      'Cancelado': 'fas fa-times-circle',
      'Sin Solución': 'fas fa-exclamation-triangle'
    };
    return iconMap[estado] || 'fas fa-question-circle';
  }
  
  getOrderTypeClass(tipo: number): string {
    return tipo === 1 ? 'type-repair' : 'type-maintenance';
  }
  
  getOrderTypeIcon(tipo: number): string {
    return tipo === 1 ? 'fas fa-wrench' : 'fas fa-cogs';
  }
  
  clearFilters(): void {
    this.searchForm.patchValue({
      searchTerm: '',
      estadoFilter: ''
    });
    this.pageNumber = 1;
    this.obtenerOrdenes();
  }
  
  viewOrderDetails(orden: OrdenReparacion): void {
    // TODO: Implementar vista de detalles
    this.notificationService.showInfo(
      `Detalles de la orden #${orden.ordenDeReparacionId}`,
      'Información'
    );
    console.log('Ver detalles de orden:', orden);
  }
  
  printOrder(orden: OrdenReparacion): void {
    // TODO: Implementar impresión
    this.notificationService.showInfo(
      `Imprimiendo orden #${orden.ordenDeReparacionId}`,
      'Información'
    );
    console.log('Imprimir orden:', orden);
  }
}