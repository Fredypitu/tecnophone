import { EstadoOrden } from "./estadoOrden";

export interface OrdenReparacion {
  // Propiedades Comunes / Obligatorias
  ordenDeReparacionId: number;
  clienteId: number;
  fechaIngreso: Date;
  tipoDeOrden: 1 | 2;
  estado: EstadoOrden | number; // Usar el enum para más claridad
  precio?: DoubleRange;
  estadoNombre: string;


  // Propiedades Comunes / Opcionales
  detalleReparacion?: string;
  fechaEgreso?: Date;
  presupuesto?: DoubleRange;
  senia?: number;
  proveedor?: string;
  costoRepuesto?: number;

  // Propiedades Específicas de Celular (de OrdenDeReparacionCelularDto)
  nombreMarcaCelular?: string;
  nombreModeloCelular?: string;
  versionCelular?: string;
  empresa?: string;
  pin?: number;
  patron?: string;
  enciende?: boolean;
  chip?: boolean;
  tarjetaSD?: boolean;
  diagnosticoCelular?: string;

  // Propiedades Específicas de PC (de OrdenDeReparacionPcDto)
  diagnosticoPc?: string;
  nombreMarcaPc?: string;
  nombreModeloPc?: string;
  versionPc?: string;
}