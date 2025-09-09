import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CustomValidators } from '../../helpers/custom-validators';
import { FormHelper } from '../../helpers/form-helper';
import { NotificationService } from '../../services/notification/notification.service';
import { APP_CONSTANTS } from '../constants/app-constants';

@Component({
  selector: 'app-form-example',
  template: `
    <div class="container mt-4">
      <div class="card">
        <div class="card-header">
          <h5>Ejemplo de Formulario con Validadores Personalizados</h5>
        </div>
        <div class="card-body">
          <form [formGroup]="exampleForm" (ngSubmit)="onSubmit()">
            
            <!-- DNI -->
            <div class="mb-3">
              <label for="dni" class="form-label">DNI *</label>
              <input 
                type="text" 
                id="dni"
                formControlName="dni"
                [class]="getFieldClasses('dni')"
                placeholder="Ej: 12345678"
                maxlength="8">
              <div class="invalid-feedback" *ngIf="isFieldInvalid('dni')">
                {{ getErrorMessage('dni') }}
              </div>
            </div>

            <!-- Teléfono -->
            <div class="mb-3">
              <label for="telefono" class="form-label">Teléfono *</label>
              <input 
                type="tel" 
                id="telefono"
                formControlName="telefono"
                [class]="getFieldClasses('telefono')"
                placeholder="Ej: 11-1234-5678"
                maxlength="15">
              <div class="invalid-feedback" *ngIf="isFieldInvalid('telefono')">
                {{ getErrorMessage('telefono') }}
              </div>
            </div>

            <!-- Email -->
            <div class="mb-3">
              <label for="email" class="form-label">Email *</label>
              <input 
                type="email" 
                id="email"
                formControlName="email"
                [class]="getFieldClasses('email')"
                placeholder="ejemplo@email.com">
              <div class="invalid-feedback" *ngIf="isFieldInvalid('email')">
                {{ getErrorMessage('email') }}
              </div>
            </div>

            <!-- Precio -->
            <div class="mb-3">
              <label for="precio" class="form-label">Precio</label>
              <input 
                type="number" 
                id="precio"
                formControlName="precio"
                [class]="getFieldClasses('precio')"
                placeholder="0.00"
                step="0.01">
              <div class="invalid-feedback" *ngIf="isFieldInvalid('precio')">
                {{ getErrorMessage('precio') }}
              </div>
            </div>

            <!-- Fecha -->
            <div class="mb-3">
              <label for="fecha" class="form-label">Fecha</label>
              <input 
                type="date" 
                id="fecha"
                formControlName="fecha"
                [class]="getFieldClasses('fecha')">
              <div class="invalid-feedback" *ngIf="isFieldInvalid('fecha')">
                {{ getErrorMessage('fecha') }}
              </div>
            </div>

            <!-- Botones -->
            <div class="d-flex gap-2">
              <button 
                type="submit" 
                class="btn btn-primary"
                [disabled]="exampleForm.invalid">
                Guardar
              </button>
              <button 
                type="button" 
                class="btn btn-secondary"
                (click)="resetForm()">
                Limpiar
              </button>
            </div>

          </form>
        </div>
      </div>

      <!-- Debug Info -->
      <div class="card mt-3" *ngIf="showDebugInfo">
        <div class="card-header">
          <h6>Debug Info</h6>
        </div>
        <div class="card-body">
          <pre>{{ getFormDebugInfo() | json }}</pre>
        </div>
      </div>
    </div>
  `
})
export class FormExampleComponent implements OnInit {
  exampleForm!: FormGroup;
  showDebugInfo = false;

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    const today = new Date();
    const minDate = new Date();
    minDate.setFullYear(today.getFullYear() - 1);
    const maxDate = new Date();
    maxDate.setFullYear(today.getFullYear() + 1);

    this.exampleForm = this.fb.group({
      dni: ['', [
        Validators.required,
        CustomValidators.dniValidator()
      ]],
      telefono: ['', [
        Validators.required,
        CustomValidators.phoneValidator()
      ]],
      email: ['', [
        Validators.required,
        Validators.email,
        Validators.maxLength(APP_CONSTANTS.VALIDATION.EMAIL.MAX_LENGTH)
      ]],
      precio: ['', [
        CustomValidators.priceValidator(0, 999999)
      ]],
      fecha: ['', [
        CustomValidators.dateRangeValidator(minDate, maxDate)
      ]]
    });
  }

  // Métodos usando FormHelper
  isFieldInvalid(controlName: string): boolean {
    return FormHelper.isFieldInvalid(this.exampleForm, controlName);
  }

  getErrorMessage(controlName: string): string {
    return FormHelper.getErrorMessage(this.exampleForm, controlName);
  }

  getFieldClasses(controlName: string): string {
    return FormHelper.getFieldClasses(this.exampleForm, controlName);
  }

  onSubmit(): void {
    if (!FormHelper.validateForm(this.exampleForm)) {
      this.notificationService.validationError('Por favor, corrija los errores en el formulario');
      return;
    }

    const formData = FormHelper.trimFormValues(this.exampleForm);
    
    // Simular guardado
    this.notificationService.showSuccess('Formulario enviado correctamente', 'Éxito');
    console.log('Datos del formulario:', formData);
  }

  resetForm(): void {
    FormHelper.resetForm(this.exampleForm);
    this.notificationService.showInfo('Formulario limpiado', 'Información');
  }

  getFormDebugInfo(): any {
    return {
      formValid: this.exampleForm.valid,
      formValue: this.exampleForm.value,
      formErrors: FormHelper.getAllErrors(this.exampleForm)
    };
  }

  toggleDebugInfo(): void {
    this.showDebugInfo = !this.showDebugInfo;
  }
}