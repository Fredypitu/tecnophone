import { Component, OnInit } from '@angular/core';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';
import { OrdenReparacion } from 'src/app/models/ordenReparacion';
import { EditOrdenDialogComponent } from 'src/app/shared/edit-orden-dialog/edit-orden-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './listar-ordenes.component.html',
  styleUrls: ['./listar-ordenes.component.scss'],
})
export class ListarOrdenesComponent implements OnInit {
  ordenes: OrdenReparacion[] = [];
  searchForm: FormGroup; 
  pageNumber = 1;
  pageSize = 10;
  totalRecords = 0;
  totalPages = 0;

  constructor(
    private ordenService: OrdenReparacionService,
    private dialog: MatDialog,
    private fb: FormBuilder
  ) {
    this.searchForm = this.fb.group({
      searchTerm: [''],
    });
  }

  ngOnInit(): void {
    this.obtenerOrdenes();
    this.searchForm
      .get('searchTerm')
      ?.valueChanges.pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(() => {
        this.pageNumber = 1; // Reiniciar a la primera página en cada nueva búsqueda
        this.obtenerOrdenes();
      });
  }

  obtenerOrdenes() {
    const searchTerm = this.searchForm.get('searchTerm')?.value || '';
    this.ordenService.getOrdenesPaginados(this.pageNumber, this.pageSize, searchTerm).subscribe({
      next: (response: any) => {
        this.ordenes = response.data;
        this.totalRecords = response.totalRecords;
        this.totalPages = response.totalPages;
      },
      error: (error) => {
        console.error('Error al cargar órdenes', error);
      },
    });
  }

  openEditDialog(orden: OrdenReparacion): void {
    const dialogRef = this.dialog.open(EditOrdenDialogComponent, {
    data: { orden },
  });

  dialogRef.afterClosed().subscribe((result) => {
    if (result) {
      this.ordenService
        .updateOrdenReparacion(orden.ordenDeReparacionId, result, orden.tipoDeOrden)
        .subscribe({
          next: () => {
            this.obtenerOrdenes();
          },
          error: (err) => console.error('Error al actualizar la orden:', err),
        });
      }
    });
  }

  cambiarPagina(page: number): void {
    this.pageNumber = page;
    this.obtenerOrdenes();
  }

obtenerClaseEstado(estadoNombre: string): string {
  const clases: { [key: string]: string } = {
    'En reparación': 'en-reparacion',
    'En espera de repuesto': 'espera-repuesto',
    'Arreglado': 'arreglado',
    'Sin solución': 'sin-solucion',
    'Entregado': 'entregado',
  };

  return clases[estadoNombre] ?? '';
}

}
