export class OrdenReparacion {
  fechaIngreso: Date;
  precio: number;
  estado: number;
  detalleReparacion: string;
  presupuesto: number;
  clienteId: string;
  tipoDeOrden: string;
  empresa: string;
  chip: boolean; 
  tarjetaSD: boolean;
  diagnosticoCelular: string;
  pin?: number;
  patron?: string;
  nombreMarcaCelular: string;
  nombreModeloCelular: string;
  versionCelular: string;
  enciende: boolean;
  diagnosticoPc: string;  
  nombreMarcaPc: string;  
  nombreModeloPc: string;  
  versionPc: string;
  seña?: number;
  proveedor?: string;
  costoRepuesto?: number;
  fechaEgreso?: Date;

    constructor(fechaIngreso: Date, precio: number, estado: number, detalleReparacion: string, presupuesto: number, clienteId: string, tipoDeOrden: string, empresa: string,
       chip: boolean, tarjetaSD: boolean, diagnosticoCelular: string, nombreMarcaPc: string, nombreModeloPc: string, versionPc: string, nombreMarcaCelular: string, 
       nombreModeloCelular: string, versionCelular: string, enciende: boolean, diagnosticoPc: string, patron?: string,  pin?: number, 
       costoRepuesto?: number, fechaEgreso?: Date,  seña?: number, proveedor?: string, 
      ) {
        this.fechaIngreso = fechaIngreso;
        this.fechaEgreso = fechaEgreso;
        this.precio = precio;
        this.estado = estado;
        this.detalleReparacion = detalleReparacion;
        this.presupuesto = presupuesto;
        this.seña = seña;
        this.proveedor = proveedor;
        this.costoRepuesto = costoRepuesto;
        this.clienteId = clienteId;
        this.tipoDeOrden = tipoDeOrden;
        this.empresa = empresa;
        this.chip = chip;
        this.tarjetaSD = tarjetaSD;
        this.diagnosticoCelular = diagnosticoCelular;
        this.pin = pin;
        this.patron = patron;
        this.nombreMarcaCelular = nombreMarcaCelular;
        this.nombreModeloCelular = nombreModeloCelular;
        this.versionCelular = versionCelular;
        this.enciende = enciende;
        this.diagnosticoPc = diagnosticoPc;
        this.nombreMarcaPc = nombreMarcaPc;
        this.nombreModeloPc = nombreModeloPc;
        this.versionPc = versionPc;
    }
}