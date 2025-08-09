import { Component, OnInit, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop'; // Para convertir observables en señales
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ClienteService } from 'src/app/services/cliente-service/cliente.service';
import { Cliente } from 'src/app/models/cliente';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { EditClienteDialogComponent } from 'src/app/shared/edit-cliente-dialog/edit-cliente-dialog.component';

@Component({
  selector: 'app-listar-clientes',
  templateUrl: './listar-clientes.component.html',
  styleUrls: ['./listar-clientes.component.scss']
})
export class ListarClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  searchForm: FormGroup;
  pageNumber = 1;
  pageSize = 10;
  totalRecords = 0;
  totalPages = 0;
  
  constructor(private clienteService: ClienteService, private fb: FormBuilder, private router: Router, private dialog: MatDialog) {
    this.searchForm = this.fb.group({
      searchTerm: ['']
    });
  }

  ngOnInit(): void {
    this.obtenerClientes();

    // Escuchar cambios en el campo de búsqueda
    this.searchForm.get('searchTerm')?.valueChanges
      .pipe(
        debounceTime(400), // Damos un poco más de tiempo antes de llamar al servidor
        distinctUntilChanged()
      )
      .subscribe(term => {
        this.pageNumber = 1; // Reiniciamos a la primera página en cada nueva búsqueda
        this.obtenerClientes(); // Volvemos a llamar a la API con el término de búsqueda
      });
  }

    obtenerClientes(): void {
      const searchTerm = this.searchForm.get('searchTerm')?.value || '';
      this.clienteService.getClientesPaginados(this.pageNumber, this.pageSize, searchTerm).subscribe({
        next: (response: any) => {
          this.clientes = response.data; // La API ya devuelve los datos filtrados y paginados
          this.totalRecords = response.totalRecords;
          this.totalPages = response.totalPages;
        },
        error: (error) => {
          console.error('Error al cargar clientes', error);
        },
        complete: () => {
          console.log('Carga de clientes completada');
        }
      });
    }

    cambiarPagina(page: number): void {
      this.pageNumber = page;
      this.obtenerClientes();
    }

  openEditDialog(cliente: Cliente): void {
    const dialogRef = this.dialog.open(EditClienteDialogComponent, {
      data: { cliente }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Al cerrar el diálogo después de una edición, simplemente recargamos los datos.
        this.clienteService.updateCliente(result.clienteId, result).subscribe(() => {
          this.obtenerClientes();
        });
      }
    });
  }

  // Eliminar cliente
  eliminarCliente(cliente: Cliente): void {
    if (confirm('¿Estás seguro de que deseas eliminar este cliente?')) {
      this.clienteService.deleteCliente(cliente.clienteId).subscribe({
        next: () => {
          console.log('Cliente eliminado:', cliente);
          this.obtenerClientes(); // Recargamos la lista para reflejar el cambio.
        },
        error: (error) => {
          console.error('Error al eliminar cliente:', error);
        }
      });
    }
  }

  navigateToAltaOrden(clientId: number) {
    this.router.navigate(['/orden/alta-orden'], { queryParams: { clientId } });
  }
}