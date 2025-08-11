import { OrdenReparacion } from './../../models/ordenReparacion';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';

@Component({
  selector: 'app-edit-orden-dialog',
  templateUrl: './edit-orden-dialog.component.html',
  styleUrls: ['./edit-orden-dialog.component.scss']
})
export class EditOrdenDialogComponent implements OnInit {
  editForm!: FormGroup;
  tipoOrden: 'celular' | 'pc' = 'celular';
  fechaIngreso: Date = new Date();
  estadosOrdenLegibles = [
    { codigo: 0, texto: 'En reparación' },
    { codigo: 1, texto: 'Esperando repuestos' },
    { codigo: 2, texto: 'Reparado' },
    { codigo: 3, texto: 'Sin solución' },
    { codigo: 4, texto: 'Entregado' }
  ];

  constructor(
    private ordenService: OrdenReparacionService,
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EditOrdenDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { orden: OrdenReparacion }
  ) {}

  ngOnInit(): void {
    this.getOrdenDetails(this.data.orden.ordenDeReparacionId);
    this.fechaIngreso = this.data.orden.fechaIngreso;
  }

  getOrdenDetails(id: number): void {
    this.ordenService.getOrdenById(id).subscribe({
      next: (ordenCompleta) => {

        this.tipoOrden = ordenCompleta.tipoDeOrden === 1 ? 'celular' : 'pc';
        this.initForm(ordenCompleta);
      },
      error: (err) => {
        console.error('Error al obtener los detalles de la orden', err);

        this.dialogRef.close();
      }
    });
  }

  initForm(orden: OrdenReparacion): void {
    this.editForm = this.fb.group({
      ordenDeReparacionId: [orden.ordenDeReparacionId],
      fechaIngreso: [orden.fechaIngreso],
      fechaEgreso: [orden.fechaEgreso || null],
      precio: [orden.precio, Validators.required],
      estado: [orden.estado, Validators.required],
      presupuesto: [orden.presupuesto],
      senia: [orden.senia],
      clienteId: [orden.clienteId],
      empresa: [orden.empresa],
      chip: [orden.chip],
      tarjetaSD: [orden.tarjetaSD],
      pin: [orden.pin],
      patron: [orden.patron],
      marcaCelular: [orden.nombreMarcaCelular],
      modeloCelular: [orden.nombreModeloCelular],
      versionCelular: [orden.versionCelular],
      enciende: [orden.enciende],
      diagnosticoCelular: [orden.diagnosticoCelular],
      detalleReparacion: [orden.detalleReparacion],
      diagnosticoPc: [orden.diagnosticoPc],
      marcaPC: [orden.nombreMarcaPc],
      modeloPC: [orden.nombreModeloPc],
      versionPC: [orden.versionPc],
    });
  }
  
  onSave(): void {
    if (this.editForm.valid) {
      this.dialogRef.close(this.editForm.value);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
