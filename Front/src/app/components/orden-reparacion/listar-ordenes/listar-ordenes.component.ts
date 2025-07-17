import { Component, OnInit } from '@angular/core';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';
import { OrdenReparacion } from 'src/app/models/ordenReparacion';

@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './listar-ordenes.component.html',
  styleUrls: ['./listar-ordenes.component.scss']
})
export class ListarOrdenesComponent implements OnInit {

  ordenes: OrdenReparacion[] = [];

  constructor(private ordenService: OrdenReparacionService) {}

  ngOnInit(): void {
    this.obtenerOrdenes();
  }

  obtenerOrdenes() {
    this.ordenService.getOrdenesAll().subscribe({
      next: (data) => {
        this.ordenes = data;
        console.log('Órdenes obtenidas:', this.ordenes);
      },
      error: (err) => {
        console.error('Error al obtener las órdenes:', err);
      }
    });
  }

  obtenerClaseEstado(estado: string | number): string {
    const estadoNum = typeof estado === 'string' ? Number(estado) : estado;
    switch (estadoNum) {
      case 0: return 'en-reparacion';
      case 1: return 'espera-repuesto';
      case 2: return 'arreglado';
      case 3: return 'sin-solucion';
      case 4: return 'entregado';
      default: return '';
    }
  }

}

