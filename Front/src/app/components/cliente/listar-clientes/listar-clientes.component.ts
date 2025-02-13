import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ClienteService } from 'src/app/services/cliente-service/cliente.service';
import { Cliente } from 'src/app/models/cliente';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-listar-clientes',
  templateUrl: './listar-clientes.component.html',
  styleUrls: ['./listar-clientes.component.scss']
})
export class ListarClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  filteredClientes: Cliente[] = [];
  searchForm: FormGroup;

  constructor(private clienteService: ClienteService, private fb: FormBuilder) {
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

  // Obtener todos los clientes
  obtenerClientes(): void {
    this.clienteService.getClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        this.filteredClientes = data; // Inicializar la lista filtrada
      },
      error: (err) => console.error('Error al obtener clientes', err),
    });
  }

  // Filtrar clientes por DNI
  filtrarClientes(term: string): void {
    this.filteredClientes = this.clientes.filter(cliente =>
      cliente.dni.toLowerCase().includes(term.toLowerCase())
    );
  }

  // Editar cliente
  editarCliente(cliente: Cliente): void {
    // Lógica para editar cliente
    console.log('Editar cliente:', cliente);
  }

  // Eliminar cliente
  eliminarCliente(cliente: Cliente): void {
    // Lógica para eliminar cliente
    console.log('Eliminar cliente:', cliente);
  }

  // Volver
  volver(): void {
    // Lógica para volver
    console.log('Volver');
  }
}