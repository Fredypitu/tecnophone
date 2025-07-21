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
  filteredOrdenes: OrdenReparacion[] = []; 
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
      .subscribe((term) => {
        this.filtrarOrdenes(term);
      });
  }

  obtenerOrdenes() {
    this.ordenService.getOrdenesPaginados(this.pageNumber, this.pageSize).subscribe({
      next: (response: any) => {
        this.ordenes = response.data;
        this.filteredOrdenes = response.data;
         this.filteredOrdenes.sort((a, b) => {
        const numA = Number(a.ordenDeReparacionId);
        const numB = Number(b.ordenDeReparacionId);
        return numA - numB;
      });
        this.totalRecords = response.totalRecords;
        this.totalPages = response.totalPages;
      },
      error: (error) => {
        console.error('Error al cargar órdenes', error);
      },
    });
  }

    filtrarOrdenes(termino: string) {
    if (!termino) {
      this.filteredOrdenes = this.ordenes;
      return;
    }
    this.filteredOrdenes = this.ordenes.filter((orden) =>
      orden.ordenDeReparacionId.toString().toLowerCase().includes(termino.toLowerCase())
    );
  }

  openEditDialog(orden: OrdenReparacion): void {
    const dialogRef = this.dialog.open(EditOrdenDialogComponent, {
      data: { orden },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.ordenService
          .updateOrdenReparacion(orden.ordenDeReparacionId, result)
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

  obtenerClaseEstado(estado: string | number): string {
    const estadoNum = typeof estado === 'string' ? Number(estado) : estado;
    switch (estadoNum) {
      case 0:
        return 'en-reparacion';
      case 1:
        return 'espera-repuesto';
      case 2:
        return 'arreglado';
      case 3:
        return 'sin-solucion';
      case 4:
        return 'entregado';
      default:
        return '';
    }
  }
}
