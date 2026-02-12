import { OrdenReparacion } from 'src/app/models/ordenReparacion';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EstadoOrden, EstadoOrdenAlta } from 'src/app/models/estadoOrden';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';
import { OrdenPdfService } from 'src/app/services/orden-pdf.service';
import { NotificationService } from 'src/app/services/notification/notification.service';
import { LoadingService } from 'src/app/services/loading/loading.service';
import { FormHelper } from 'src/app/helpers/form-helper';
import { CustomValidators } from 'src/app/helpers/custom-validators';
import { APP_CONSTANTS } from 'src/app/shared/constants/app-constants';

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

  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private OrdenReparacionService: OrdenReparacionService,
    private route: ActivatedRoute,
    private router: Router,
    private ordenPdfService: OrdenPdfService,
    private notificationService: NotificationService,
    private loadingService: LoadingService
  ) {
    this.ordenForm = this.fb.group({});
  }
  
  // Método para calcular el progreso del formulario
  getFormProgress(): number {
    if (!this.ordenForm) return 0;
    
    const requiredFields = this.getRequiredFieldsForCurrentType();
    const validControls = requiredFields.filter(key => {
      const control = this.ordenForm.get(key);
      return control && control.valid && control.value !== null && control.value !== '';
    });
    
    return Math.round((validControls.length / requiredFields.length) * 100);
  }

  private getRequiredFieldsForCurrentType(): string[] {
    const commonRequired = ['clienteId', 'fechaIngreso', 'tipoDeOrden', 'estado'];
    
    if (this.tipoOrden === 'celular') {
      return [...commonRequired, 'diagnosticoCelular'];
    } else {
      return [...commonRequired, 'diagnosticoPc'];
    }
  }

  // Método para verificar si el formulario es válido
  isFormValid(): boolean {
    if (!this.ordenForm) return false;
    
    const requiredFields = this.getRequiredFieldsForCurrentType();
    return requiredFields.every(field => {
      const control = this.ordenForm.get(field);
      return control && control.valid && control.value !== null && control.value !== '';
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.clientId = params['clientId'] || null;
      
      // Validar que exista un cliente antes de inicializar el formulario
      if (!this.clientId) {
        this.notificationService.showWarning(
          'Debe seleccionar un cliente antes de crear una orden',
          'Cliente Requerido'
        );
        this.router.navigate(['/cliente/listar-clientes']);
        return;
      }
      
      this.initForm();
    });
  }

  private initForm(): void {
    this.ordenForm = this.fb.group({
      clienteId: [this.clientId, [Validators.required]],
      fechaIngreso: [this.getCurrentDate(), [Validators.required]],
      tipoDeOrden: ['celular', [Validators.required]],
      estado: [EstadoOrden.EnReparacion, [Validators.required]],
      precio: [null, [CustomValidators.priceValidator(0, 999999)]],
      presupuesto: [null, [CustomValidators.priceValidator(0, 999999)]],
      senia: [null, [CustomValidators.priceValidator(0, 999999)]],
      empresa: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      patron: ['', [Validators.maxLength(20)]],
      nombreMarcaCelular: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      nombreModeloCelular: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      versionCelular: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      enciende: [false],
      chip: [false],
      tarjetaSD: [false],
      pin: ['0', [Validators.pattern(APP_CONSTANTS.PATTERNS.ONLY_NUMBERS)]],
      diagnosticoCelular: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.DESCRIPTION.MAX_LENGTH)]],
      diagnosticoPc: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.DESCRIPTION.MAX_LENGTH)]],
      nombreMarcaPc: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      nombreModeloPC: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      versionPc: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH)]],
      detalleReparacion: ['', [Validators.maxLength(APP_CONSTANTS.VALIDATION.DESCRIPTION.MAX_LENGTH)]],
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
    const diagPC: AbstractControl | null = this.ordenForm.get('diagnosticoPc');

    if (!diagCel || !diagPC) return;

    if (tipo === 'celular') {
      // Limpiar campos de PC
      this.clearPcFields();
      
      // Configurar validaciones para celular
      diagCel.setValidators([Validators.required]);
      diagPC.clearValidators();
      diagPC.setValue('');
    } else { // 'pc'
      // Limpiar campos de celular
      this.clearCelularFields();
      
      // Configurar validaciones para PC
      diagPC.setValidators([Validators.required]);
      diagCel.clearValidators();
      diagCel.setValue('');
    }

    diagCel.updateValueAndValidity();
    diagPC.updateValueAndValidity();
  }

  private clearCelularFields(): void {
    const celularFields = [
      'nombreMarcaCelular', 'nombreModeloCelular', 'versionCelular',
      'empresa', 'pin', 'patron', 'enciende', 'chip', 'tarjetaSD'
    ];
    
    celularFields.forEach(field => {
      const control = this.ordenForm.get(field);
      if (control) {
        if (field === 'enciende' || field === 'chip' || field === 'tarjetaSD') {
          control.setValue(false);
        } else if (field === 'pin') {
          control.setValue('0');
        } else {
          control.setValue('');
        }
      }
    });
  }

  private clearPcFields(): void {
    const pcFields = [
      'nombreMarcaPc', 'nombreModeloPC', 'versionPc'
    ];
    
    pcFields.forEach(field => {
      const control = this.ordenForm.get(field);
      if (control) {
        control.setValue('');
      }
    });
  }

  // Métodos usando FormHelper
  isFieldInvalid(controlName: string): boolean {
    return FormHelper.isFieldInvalid(this.ordenForm, controlName);
  }

  getErrorMessage(controlName: string): string {
    return FormHelper.getErrorMessage(this.ordenForm, controlName);
  }

  getFieldClasses(controlName: string): string {
    return FormHelper.getFieldClasses(this.ordenForm, controlName);
  }

  // Método para obtener fecha actual en formato correcto
  private getCurrentDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  onTipoOrdenChange(event: any) {
    const val = event?.target?.value as 'celular' | 'pc';
    if (val && val !== this.tipoOrden) {
      this.tipoOrden = val;
      this.ordenForm.get('tipoDeOrden')?.setValue(val);
      this.updateValidatorsForTipo(val);
      
      // Mostrar notificación de cambio
      this.notificationService.showInfo(
        `Campos cambiados a modo ${val.toUpperCase()}`,
        'Tipo de Orden'
      );
    }
  }

  async onSubmit(): Promise<void> {
    if (!FormHelper.validateForm(this.ordenForm)) {
      this.notificationService.validationError('Por favor, corrija los errores en el formulario');
      return;
    }

    const formData = FormHelper.trimFormValues(this.ordenForm);
    const ordenData = {
      ...formData,
      tipoDeOrden: this.TIPO_ORDEN_MAP[this.tipoOrden],
      estado: this.ESTADO_ORDEN_MAP[formData.estado as EstadoOrdenAlta]
    };

    await this.agregarOrdenReparacion(ordenData as OrdenReparacion);
  }

  async agregarOrdenReparacion(ordenReparacion: OrdenReparacion): Promise<void> {
    this.isSubmitting = true;
    try {
      const nuevaOrdenReparacion = await this.loadingService.executeWithLoading(
        this.OrdenReparacionService.addOrdenReparacion(ordenReparacion).toPromise()
      );
      
      if (nuevaOrdenReparacion) {
        this.notificationService.ordenCreated(nuevaOrdenReparacion.ordenDeReparacionId);
        this.ordenPdfService.imprimirOrden(nuevaOrdenReparacion, {
          backgroundBase64: ''
        });
        this.handleSuccess();
      }
    } catch (error) {
      console.error('Error al crear orden:', error);
    } finally {
      this.isSubmitting = false;
    }
  }

  private handleSuccess(): void {
    FormHelper.resetForm(this.ordenForm);
    this.router.navigate(['/dashboard']);
  }

  onCancel(): void {
    this.ordenForm.reset();
    this.router.navigate(['/dashboard']);
  }
}