import { EstadoOrden } from "./estadoOrden";

export interface OrdenReparacion {
  // Propiedades Comunes / Obligatorias
  ordenDeReparacionId: number;
  clienteId: number;
  tipoDeOrden: '1' | '2'; // '1' para Celular, '2' para PC
  fechaIngreso: Date;
  estado: EstadoOrden | number; // Usar el enum para más claridad
  precio: number;

  // Propiedades Comunes / Opcionales
  detalleReparacion?: string;
  fechaEgreso?: Date;
  presupuesto?: number;
  seña?: number;
  proveedor?: string;
  costoRepuesto?: number;

  // Propiedades Específicas de Celular (de OrdenDeReparacionCelularDto)
  nombreMarcaCelular?: string;
  nombreModeloCelular?: string;
  versionCelular?: string;
  chip?: boolean;
  tarjetaSD?: boolean;
  enciende?: boolean;
  empresa?: string;
  pin?: number;
  patron?: string;
  diagnosticoCelular?: string;

  // Propiedades Específicas de PC (de OrdenDeReparacionPcDto)
  diagnosticoPc?: string;
  nombreMarcaPc?: string;
  nombreModeloPc?: string;
  versionPc?: string;
}