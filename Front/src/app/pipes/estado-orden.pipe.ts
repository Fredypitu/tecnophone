import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'estadoOrden'
})

export class EstadoOrdenPipe implements PipeTransform {

  private map: Record<number, string> = {
    0: 'En reparación',
    1: 'En espera de repuesto',
    2: 'Arreglado',
    3: 'Sin solución',
    4: 'Entregado'
  };

transform(value: number | string): string {
  const key = typeof value === 'string' ? parseInt(value, 10) : value;
  return this.map[key] ?? 'Desconocido';
}
}

