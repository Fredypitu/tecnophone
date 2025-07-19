export class OrdenReparacion {
  ordenDeReparacionId: number;
  fechaIngreso: Date;
  fechaEgreso?: Date;
  precio: number;
  estado: string;
  detalleReparacion: string;
  presupuesto?: number;
  seña?: number;
  proveedor?: string;
  costoRepuesto?: number;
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

    constructor(ordenDeReparacionId: number, fechaIngreso: Date, precio: number, estado: string, detalleReparacion: string,  clienteId: string, tipoDeOrden: string, empresa: string,
       chip: boolean, tarjetaSD: boolean, diagnosticoCelular: string, nombreMarcaPc: string, nombreModeloPc: string, versionPc: string, nombreMarcaCelular: string, 
       nombreModeloCelular: string, versionCelular: string, enciende: boolean, diagnosticoPc: string, presupuesto?: number, patron?: string,  pin?: number, 
       costoRepuesto?: number, fechaEgreso?: Date,  seña?: number, proveedor?: string, 
      ) {
        this.ordenDeReparacionId = ordenDeReparacionId;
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
/*
export class OrdenReparacionBase {
  id?: string;
  fechaIngreso: Date;
  fechaEgreso?: Date;
  precio: number;
  estado: string;
  detalleReparacion: string;
  presupuesto?: number;
  seña?: number;
  proveedor?: string;
  costoRepuesto?: number;
  clienteId: string;
  empresa: string;

  constructor(base: {
    fechaIngreso: Date;
    precio: number;
    estado: string;
    detalleReparacion: string;
    clienteId: string;
    empresa: string;
    fechaEgreso?: Date;
    presupuesto?: number;
    seña?: number;
    proveedor?: string;
    costoRepuesto?: number;
  }) {
    Object.assign(this, base);
  }
}

export class OrdenReparacionCelular extends OrdenReparacionBase {
  tipo: 'celular' = 'celular';
  chip: boolean;
  tarjetaSD: boolean;
  diagnostico: string;
  pin?: number;
  patron?: string;
  marca: string;
  modelo: string;
  version: string;
  enciende: boolean;

  constructor(base: OrdenReparacionBase, celular: {
    chip: boolean;
    tarjetaSD: boolean;
    diagnostico: string;
    pin?: number;
    patron?: string;
    marca: string;
    modelo: string;
    version: string;
    enciende: boolean;
  }) {
    super(base);
    Object.assign(this, celular);
  }
}

export class OrdenReparacionPC extends OrdenReparacionBase {
  tipo: 'pc' = 'pc';
  diagnostico: string;
  marca: string;
  modelo: string;
  version: string;

  constructor(base: OrdenReparacionBase, pc: {
    diagnostico: string;
    marca: string;
    modelo: string;
    version: string;
  }) {
    super(base);
    Object.assign(this, pc);
  }
}

export type OrdenReparacion = OrdenReparacionCelular | OrdenReparacionPC; */