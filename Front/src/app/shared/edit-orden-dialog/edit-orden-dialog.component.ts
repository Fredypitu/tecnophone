import { OrdenReparacion } from './../../models/ordenReparacion';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';
import { FormHelper } from 'src/app/helpers/form-helper';
import { CustomValidators } from 'src/app/helpers/custom-validators';
import { APP_CONSTANTS, APP_UTILS } from 'src/app/shared/constants/app-constants';
import { LoadingService } from 'src/app/services/loading/loading.service';

@Component({
  selector: 'app-edit-orden-dialog',
  templateUrl: './edit-orden-dialog.component.html',
  styleUrls: ['./edit-orden-dialog.component.scss']
})
export class EditOrdenDialogComponent implements OnInit {
  editForm!: FormGroup;
  tipoOrden: 'celular' | 'pc' = 'celular';
  fechaIngreso: Date = new Date();
  
  // Usar la única fuente de verdad para los estados
  estadosOrdenLegibles = APP_UTILS.getAllOrderStates().map(estado => ({
    codigo: estado.id,
    texto: estado.name,
    icon: estado.icon
  }));

  constructor(
    private ordenService: OrdenReparacionService,
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EditOrdenDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { orden: OrdenReparacion },
    private loadingService: LoadingService
  ) {}

  ngOnInit(): void {
    this.getOrdenDetails(this.data.orden.ordenDeReparacionId);
    this.fechaIngreso = this.data.orden.fechaIngreso;
  }

  async getOrdenDetails(id: number): Promise<void> {
    try {
      const ordenCompleta = await this.loadingService.executeWithLoading(
        this.ordenService.getOrdenById(id).toPromise()
      );

      if (ordenCompleta) {
        this.tipoOrden = ordenCompleta.tipoDeOrden === 1 ? 'celular' : 'pc';
        this.initForm(ordenCompleta);
      } else {
        console.error('No se pudo obtener la orden');
        this.dialogRef.close();
      }
      
    } catch (err) {
      console.error('Error al obtener los detalles de la orden', err);
      this.dialogRef.close();
    }
  }

  initForm(orden: OrdenReparacion): void {
    // Formatear la fecha de egreso si existe
    let fechaEgresoFormateada = null;
    if (orden.fechaEgreso) {
      const fecha = new Date(orden.fechaEgreso);
      fechaEgresoFormateada = fecha.toISOString().split('T')[0];
    }

    this.editForm = this.fb.group({
      ordenDeReparacionId: [orden.ordenDeReparacionId],
      fechaIngreso: [orden.fechaIngreso, [Validators.required]],
      fechaEgreso: [fechaEgresoFormateada],
      precio: [orden.precio, [CustomValidators.priceValidator(0, 999999)]],
      estado: [orden.estado, [Validators.required]],
      presupuesto: [orden.presupuesto, [CustomValidators.priceValidator(0, 999999)]],
      senia: [orden.senia, [CustomValidators.priceValidator(0, 999999)]],
      clienteId: [orden.clienteId],
      empresa: [orden.empresa, [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      chip: [orden.chip],
      tarjetaSD: [orden.tarjetaSD],
      pin: [orden.pin, [Validators.pattern(APP_CONSTANTS.PATTERNS.ONLY_NUMBERS)]],
      patron: [orden.patron, [Validators.maxLength(20)]],
      marcaCelular: [orden.nombreMarcaCelular, [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      modeloCelular: [orden.nombreModeloCelular, [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      versionCelular: [orden.versionCelular, [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      enciende: [orden.enciende],
      diagnosticoCelular: [orden.diagnosticoCelular, [Validators.maxLength(APP_CONSTANTS.VALIDATION.DESCRIPTION.MAX_LENGTH)]],
      detalleReparacion: [orden.detalleReparacion, [Validators.maxLength(APP_CONSTANTS.VALIDATION.DESCRIPTION.MAX_LENGTH)]],
      diagnosticoPc: [orden.diagnosticoPc, [Validators.maxLength(APP_CONSTANTS.VALIDATION.DESCRIPTION.MAX_LENGTH)]],
      marcaPC: [orden.nombreMarcaPc, [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      modeloPC: [orden.nombreModeloPc, [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      versionPC: [orden.versionPc, [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
    });

    // Escuchar cambios en el estado para actualizar automáticamente la fecha de egreso
    this.editForm.get('estado')?.valueChanges.subscribe(estadoValue => {
      const estadoNumerico = Number(estadoValue);
      const fechaEgresoActual = this.editForm.get('fechaEgreso')?.value;
      
      // Si el estado cambia a "Entregado" (APP_CONSTANTS.ORDER_STATES.ENTREGADO.id = 4) 
      // y no hay fecha de egreso, establecerla automáticamente
      if (estadoNumerico === APP_CONSTANTS.ORDER_STATES.ENTREGADO.id && !fechaEgresoActual) {
        const fechaActual = new Date().toISOString().split('T')[0];
        this.editForm.patchValue({ fechaEgreso: fechaActual }, { emitEvent: false });
      }
    });
  }

  // Métodos usando FormHelper
  isFieldInvalid(controlName: string): boolean {
    return FormHelper.isFieldInvalid(this.editForm, controlName);
  }

  getErrorMessage(controlName: string): string {
    return FormHelper.getErrorMessage(this.editForm, controlName);
  }

  getFieldClasses(controlName: string): string {
    return FormHelper.getFieldClasses(this.editForm, controlName);
  }
  
  onSave(): void {
    if (!FormHelper.validateForm(this.editForm)) {
      return;
    }
    
    const formData = FormHelper.trimFormValues(this.editForm);
    this.dialogRef.close(formData);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
