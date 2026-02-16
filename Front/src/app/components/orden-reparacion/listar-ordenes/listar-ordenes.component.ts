import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';
import { OrdenReparacion } from 'src/app/models/ordenReparacion';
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
  isSearching = false;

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
    this.obtenerOrdenes(true);
    
    this.searchForm
      .get('searchTerm')
      ?.valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => {
        this.pageNumber = 1;
        this.obtenerOrdenes(false);
      });
    
    this.searchForm
      .get('estadoFilter')
      ?.valueChanges.pipe(distinctUntilChanged())
      .subscribe(() => {
        this.pageNumber = 1;
        this.obtenerOrdenes(true); 
      });
  }

  async obtenerOrdenes(useGlobalLoading: boolean = true): Promise<void> {
    try {
      const searchTerm = this.searchForm.get('searchTerm')?.value?.trim() || '';
      
      // Preparamos la petición
      const requestPromise = this.ordenService
        .getOrdenesPaginados(this.pageNumber, this.pageSize, searchTerm)
        .toPromise();

      let response;

      if (useGlobalLoading) {
        response = await this.loadingService.executeWithLoading(requestPromise);
      } else {
        this.isSearching = true;
        this.cdr.markForCheck();
        try {
          response = await requestPromise;
        } finally {
          this.isSearching = false;
          this.cdr.markForCheck();
        }
      }

      this.ordenes = response.data;
      this.totalRecords = response.totalRecords;
      this.totalPages = response.totalPages;
      this.cdr.markForCheck();
    } catch (error) {
      console.error('Error al cargar órdenes', error);
      this.isSearching = false;
    }
  }

  openEditDialog(orden: OrdenReparacion): void {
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
            result.estado = Number(result.estado);
            
            if (result.fechaEgreso) {
              const fecha = new Date(result.fechaEgreso);
              result.fechaEgreso = fecha.toISOString();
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
          }
        }
      });
    });
  }

  cambiarPagina(page: number): void {
    this.pageNumber = page;
    this.obtenerOrdenes(true);
  }

  cambiarTamanoPagina(event: any): void {
    const newSize = +(event.target as HTMLSelectElement).value;
    this.pageSize = newSize;
    this.pageNumber = 1;
    this.obtenerOrdenes(true);
  }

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

/*   refrescarLista(): void {
    this.pageNumber = 1;
    this.searchForm.get('searchTerm')?.setValue('');
    this.obtenerOrdenes();
    this.notificationService.showInfo('Lista actualizada', 'Información');
  } */

  getMaxRecords(): number {
    return Math.min(this.pageNumber * this.pageSize, this.totalRecords);
  }

  readonly VIRTUAL_SCROLL_THRESHOLD = 50;
  readonly ITEM_HEIGHT = 80;

  get useVirtualScrolling(): boolean {
    return this.ordenes.length > this.VIRTUAL_SCROLL_THRESHOLD;
  }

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

  readonly formatDate = (date: string): string => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-ES');
  };
  
  // === MÉTODOS PREMIUM  ===
/*   getActiveOrders(): number {
    return this.ordenes.filter(orden => 
      orden.estadoNombre !== 'Entregado'
    ).length;
  } */
  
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
    return APP_UTILS.getOrderStateClassByName(estado);
  }
  
  getStatusIcon(estado: string): string {
    const state = Object.values(APP_CONSTANTS.ORDER_STATES).find(
      s => s.name.toLowerCase() === estado.toLowerCase()
    );
    return state?.icon || 'fas fa-question-circle';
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
    this.obtenerOrdenes(true);
  }
  
  viewOrderDetails(orden: OrdenReparacion): void {
    this.notificationService.showInfo(
      `Detalles de la orden #${orden.ordenDeReparacionId}`,
      'Información'
    );
    console.log('Ver detalles de orden:', orden);
  }
  
  printOrder(orden: OrdenReparacion): void {
    this.notificationService.showInfo(
      `Imprimiendo orden #${orden.ordenDeReparacionId}`,
      'Información'
    );
    console.log('Imprimir orden:', orden);
  }
}