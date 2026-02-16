import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ClienteService } from 'src/app/services/cliente-service/cliente.service';
import { Cliente } from 'src/app/models/cliente';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { EditClienteDialogComponent } from 'src/app/shared/edit-cliente-dialog/edit-cliente-dialog.component';
import { NotificationService } from 'src/app/services/notification/notification.service';
import { LoadingService } from 'src/app/services/loading/loading.service';
import {
  APP_CONSTANTS,
  APP_UTILS,
} from 'src/app/shared/constants/app-constants';

@Component({
  selector: 'app-listar-clientes',
  templateUrl: './listar-clientes.component.html',
  styleUrls: ['./listar-clientes.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListarClientesComponent implements OnInit, OnDestroy {
  clientes: Cliente[] = [];
  searchForm: FormGroup;
  pageNumber = 1;
  pageSize = APP_CONSTANTS.PAGINATION.DEFAULT_PAGE_SIZE;
  totalRecords = 0;
  totalPages = 0;
  pageSizeOptions = APP_CONSTANTS.PAGINATION.PAGE_SIZE_OPTIONS;
  isSearching = false;

  constructor(
    private clienteService: ClienteService,
    private fb: FormBuilder,
    private router: Router,
    private dialog: MatDialog,
    private notificationService: NotificationService,
    private loadingService: LoadingService,
    private cdr: ChangeDetectorRef
  ) {
    this.searchForm = this.fb.group({
      searchTerm: [''],
    });
  }

  ngOnInit(): void {
    this.obtenerClientes();

    this.obtenerClientes(true); 

        this.searchForm
          .get('searchTerm')
          ?.valueChanges.pipe(
            debounceTime(400),
            distinctUntilChanged()
          )
          .subscribe(() => {
            this.pageNumber = 1;
            this.obtenerClientes(false); 
          });
  }

  async obtenerClientes(useGlobalLoading: boolean = true): Promise<void> {
      try {
        const searchTerm = this.searchForm.get('searchTerm')?.value?.trim() || '';
        
        const requestPromise = this.clienteService
          .getClientesPaginados(this.pageNumber, this.pageSize, searchTerm)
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

        this.clientes = response.data;
        this.totalRecords = response.totalRecords;
        this.totalPages = response.totalPages;
        this.cdr.markForCheck();
      } catch (error) {
        console.error('Error al cargar clientes', error);
        this.isSearching = false;
      }
    }

  cambiarPagina(page: number): void {
    this.pageNumber = page;
    this.obtenerClientes(true);
  }

  cambiarTamanoPagina(event: any): void {
    const newSize = +(event.target as HTMLSelectElement).value;
    this.pageSize = newSize;
    this.pageNumber = 1; 
    this.obtenerClientes(true); 
  }

  // Métodos de utilidad para el template
/*   formatDNI(dni: string): string {
    return APP_UTILS.formatDNI(dni);
  } */

/*   formatPhone(phone: string): string {
    return APP_UTILS.formatPhone(phone);
  } */

  // Método para trackBy en *ngFor (mejora performance)
  trackByClienteId(_index: number, cliente: Cliente): number {
    return cliente.clienteId;
  }

  openEditDialog(cliente: Cliente): void {
    const dialogRef = this.dialog.open(EditClienteDialogComponent, {
      data: { cliente },
      width: '600px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      if (result) {
        try {
          await this.loadingService.executeWithLoading(
            this.clienteService
              .updateCliente(result.clienteId, result)
              .toPromise()
          );

          const nombreCompleto = `${result.nombre} ${result.apellido}`;
          this.notificationService.clienteUpdated(nombreCompleto);
          this.obtenerClientes();
        } catch (error) {
          console.error('Error al actualizar cliente:', error);
          // El ErrorInterceptor ya maneja la notificación
        }
      }
    });
  }

  async eliminarCliente(cliente: Cliente): Promise<void> {
    const nombreCompleto = `${cliente.nombre} ${cliente.apellido}`;

    // Importar el componente de confirmación
    const { ConfirmDialogComponent } = await import('src/app/shared/confirm-dialog/confirm-dialog.component');
    
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Eliminar Cliente',
        message: `¿Estás seguro de que deseas eliminar al cliente ${nombreCompleto}? Esta acción no se puede deshacer.`,
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        type: 'danger'
      },
      width: '500px',
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(async (confirmed) => {
      if (!confirmed) {
        return;
      }

      try {
        await this.loadingService.executeWithLoading(
          this.clienteService.deleteCliente(cliente.clienteId).toPromise()
        );

        this.notificationService.clienteDeleted(nombreCompleto);

        // Si estamos en la última página y solo queda un elemento, ir a la página anterior
        if (this.clientes.length === 1 && this.pageNumber > 1) {
          this.pageNumber--;
        }

        this.obtenerClientes();
      } catch (error) {
        console.error('Error al eliminar cliente:', error);
        // El ErrorInterceptor ya maneja la notificación
      }
    });
  }

  navigateToAltaOrden(clientId: number): void {
    this.router.navigate(['/orden/alta-orden'], { queryParams: { clientId } });
  }

  // Método para refrescar la lista
  refrescarLista(): void {
    this.pageNumber = 1;
    this.searchForm.get('searchTerm')?.setValue('');
    this.obtenerClientes();
    this.notificationService.showInfo('Lista actualizada', 'Información');
  }

  // Método para calcular el máximo de registros mostrados
  getMaxRecords(): number {
    return Math.min(this.pageNumber * this.pageSize, this.totalRecords);
  }

  // Virtual scrolling configuration
  readonly VIRTUAL_SCROLL_THRESHOLD = 50; // Usar virtual scroll si hay más de 50 elementos
  readonly ITEM_HEIGHT = 60; // Altura estimada de cada fila en píxeles

  get useVirtualScrolling(): boolean {
    return this.clientes.length > this.VIRTUAL_SCROLL_THRESHOLD;
  }

  // Performance optimizations

  // Memoized calculations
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

  // === MÉTODOS PREMIUM ===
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

    // Ajustar el inicio si estamos cerca del final
    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  clearFilters(): void {
    this.searchForm.patchValue({ searchTerm: '' });
    this.pageNumber = 1;
    this.obtenerClientes(true);
  }

  ngOnDestroy(): void {
    // Limpieza si es necesaria
  }
}
