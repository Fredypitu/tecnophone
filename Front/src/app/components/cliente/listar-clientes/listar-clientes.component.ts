import { Component, OnInit, Signal, signal } from '@angular/core';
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
  filteredClientes: Cliente[] = [];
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
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(term => {
        this.filtrarClientes(term);
      });
  }

    obtenerClientes(): void {
      this.clienteService.getClientesPaginados(this.pageNumber, this.pageSize).subscribe({
        next: (response: any) => {
          this.clientes = response.data;
          this.filteredClientes = response.data;
          this.filteredClientes.sort((a, b) => a.dni.localeCompare(b.dni));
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

    // Filtrar clientes por DNI
    filtrarClientes(term: string): void {
      this.filteredClientes = this.clientes.filter(cliente =>
        cliente.dni.toLowerCase().includes(term.toLowerCase())
      );
  }

  openEditDialog(cliente: Cliente): void {
    const dialogRef = this.dialog.open(EditClienteDialogComponent, {
      data: { cliente }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.clienteService.updateCliente(result.clienteId, result).subscribe(updatedCliente => {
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
          // Eliminar el cliente de la lista local
          this.clientes = this.clientes.filter(c => c.clienteId !== cliente.clienteId);
          console.log('Cliente eliminado:', cliente);
        },
        error: (error) => {
          console.error('Error al eliminar cliente:', error);
        },
        complete: () => {
          console.log('Operación de eliminación completada');
          this.obtenerClientes();
        }
      });
    }
  }

  navigateToAltaOrden(clientId: number) {
    this.router.navigate(['/orden/alta-orden'], { queryParams: { clientId } });
  }

  // Volver
  volver(): void {
    this.router.navigate(['/cliente']);
  }
}