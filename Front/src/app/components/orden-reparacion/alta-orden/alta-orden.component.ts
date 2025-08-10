import { OrdenReparacion } from 'src/app/models/ordenReparacion';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { EstadoOrden, EstadoOrdenAlta } from 'src/app/models/estadoOrden';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';

@Component({
  selector: 'app-alta-orden',
  templateUrl: './alta-orden.component.html',
  styleUrls: ['./alta-orden.component.scss']
})
export class AltaOrdenComponent implements OnInit {
  ordenForm: FormGroup;
  tipoOrden: 'celular' | 'pc' = 'celular';
  clientId: string | null = null;
  estados = EstadoOrdenAlta;

  private readonly ESTADO_ORDEN_MAP: Record<EstadoOrdenAlta, number> = {
    [EstadoOrdenAlta.EnReparacion]: 0,
    [EstadoOrdenAlta.EnEsperaDeRepuesto]: 1,
  };

  private readonly TIPO_ORDEN_MAP: { celular: number; pc: number } = {
    'celular': 1,
    'pc': 2
  };

  estadosOrdenLegibles = Object.values(EstadoOrdenAlta).map(estado => ({
    valor: estado,
    texto: this.estadoToText(estado),
    codigo: this.ESTADO_ORDEN_MAP[estado]
  }));

  private estadoToText(estado: EstadoOrdenAlta): string {
    const textos = {
      [EstadoOrdenAlta.EnReparacion]: 'En reparación',
      [EstadoOrdenAlta.EnEsperaDeRepuesto]: 'Esperando repuestos'
    };
    return textos[estado];
  }

  constructor(
    private fb: FormBuilder,
    private OrdenReparacionService: OrdenReparacionService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
  ) {
    this.ordenForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.clientId = params['clientId'] || null;
      this.initForm();
    });
  }

  private initForm(): void {
    this.ordenForm = this.fb.group({
      clienteId: [this.clientId],
      fechaIngreso: [this.getCurrentDate()],
      tipoDeOrden: ['celular'],
      estado: [EstadoOrden.EnReparacion],
      precio: [''],
      presupuesto: [''],
      seña: [''],
      empresa: [''],
      patron: [''],
      marcaCelular: [''],
      modeloCelular: [''],
      versionCelular: [''],
      enciende: [false],
      chip: [false],
      tarjetaSD: [false],
      pin: ['0'],
      diagnosticoCelular: [''],
      diagnosticoPC: [''],
      marcaPC: [''],
      modeloPC: [''],
      versionPC: [''],
      detalleReparacion: ['']
    });

    const tipoInicial = (this.ordenForm.get('tipoDeOrden')?.value as 'celular' | 'pc') || 'celular';
    this.tipoOrden = tipoInicial;
    this.updateValidatorsForTipo(this.tipoOrden);

    this.ordenForm.get('tipoDeOrden')?.valueChanges.subscribe((val: 'celular' | 'pc') => {
      this.tipoOrden = val;
      this.updateValidatorsForTipo(val);
    });
  }

  private updateValidatorsForTipo(tipo: 'celular' | 'pc'): void {
    const diagCel: AbstractControl | null = this.ordenForm.get('diagnosticoCelular');
    const diagPC: AbstractControl | null = this.ordenForm.get('diagnosticoPC');

    if (!diagCel || !diagPC) return;

    if (tipo === 'celular') {
      diagCel.setValidators([Validators.required]);
      diagPC.clearValidators();
      diagPC.setValue('');
    } else { // 'pc'
      diagPC.setValidators([Validators.required]);
      diagCel.clearValidators();
      diagCel.setValue('');
    }

    diagCel.updateValueAndValidity();
    diagPC.updateValueAndValidity();
  }

  get f() {
    return this.ordenForm.controls;
  }

  onTipoOrdenChange(event: any) {
    const val = event?.target?.value;
    if (val) {
      this.ordenForm.get('tipoDeOrden')?.setValue(val);
    }
  }

  onSubmit(): void {
    if (this.ordenForm.invalid) {
      this.markFormAsTouched();
      return;
    }

    const ordenData = {
      ...this.ordenForm.value,
      tipoDeOrden: this.TIPO_ORDEN_MAP[this.tipoOrden],
      estado: this.ESTADO_ORDEN_MAP[this.ordenForm.value.estado as EstadoOrdenAlta]
    };

    this.agregarOrdenReparacion(ordenData as OrdenReparacion);
  }

  private markFormAsTouched(): void {
    Object.values(this.ordenForm.controls).forEach(control => {
      control.markAsTouched();
    });
  }

  agregarOrdenReparacion(ordenReparacion: OrdenReparacion): void {
    this.OrdenReparacionService.addOrdenReparacion(ordenReparacion).subscribe({
      next: (nuevaOrdenReparacion) => {
        console.log('Orden agregado:', nuevaOrdenReparacion);
        this.toastr.success('Orden agregado con éxito', 'Alta nueva orden', {
          positionClass: 'toast-bottom-full-width',
        });
        this.handleSuccess();
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  private handleSuccess(): void {
    this.ordenForm.reset();
    // Redirigir a imprimir orden
  }

  private handleError(err: any): void {
    this.toastr.error(err?.message || 'Error desconocido', 'Error', {
      positionClass: 'toast-bottom-full-width',
    });
  }

  getCurrentDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onCancel(): void {
    this.ordenForm.reset();
  }
}

