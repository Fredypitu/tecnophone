import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Cliente } from 'src/app/models/cliente';
import { ClienteService } from 'src/app/services/cliente-service/cliente.service';
import { Router } from '@angular/router';
import { NotificationService } from 'src/app/services/notification/notification.service';
import { LoadingService } from 'src/app/services/loading/loading.service';
import { FormHelper } from 'src/app/helpers/form-helper';
import { CustomValidators } from 'src/app/helpers/custom-validators';
import { APP_CONSTANTS } from 'src/app/shared/constants/app-constants';

@Component({
  selector: 'app-alta-cliente',
  templateUrl: './alta-cliente.component.html',
  styleUrls: ['./alta-cliente.component.scss'],
})
export class AltaClienteComponent implements OnInit {
  clienteForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private clienteService: ClienteService,
    private router: Router,
    private notificationService: NotificationService,
    private loadingService: LoadingService
  ) {
    this.clienteForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.clienteForm = this.fb.group({
      nombre: [
        '',
        [
          Validators.required,
          Validators.minLength(APP_CONSTANTS.VALIDATION.NAME.MIN_LENGTH),
          Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH),
          Validators.pattern(APP_CONSTANTS.PATTERNS.ONLY_LETTERS),
        ],
      ],
      apellido: [
        '',
        [
          Validators.required,
          Validators.minLength(APP_CONSTANTS.VALIDATION.NAME.MIN_LENGTH),
          Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH),
          Validators.pattern(APP_CONSTANTS.PATTERNS.ONLY_LETTERS),
        ],
      ],
      dni: ['', [Validators.required, CustomValidators.dniValidator()]],
      telefono: ['', [Validators.required, CustomValidators.phoneValidator()]],
      direccion: [
        '',
        [
          Validators.required,
          Validators.maxLength(APP_CONSTANTS.VALIDATION.ADDRESS.MAX_LENGTH),
        ],
      ],
      email: [
        '',
        [
          Validators.required,
          Validators.email,
          Validators.maxLength(APP_CONSTANTS.VALIDATION.EMAIL.MAX_LENGTH),
        ],
      ],
    });
  }

  // Métodos usando FormHelper
  isFieldInvalid(controlName: string): boolean {
    return FormHelper.isFieldInvalid(this.clienteForm, controlName);
  }

  getErrorMessage(controlName: string): string {
    return FormHelper.getErrorMessage(this.clienteForm, controlName);
  }

  getFieldClasses(controlName: string): string {
    return FormHelper.getFieldClasses(this.clienteForm, controlName);
  }

  // Métodos de validación de entrada mejorados
  allowOnlyLetters(event: KeyboardEvent): void {
    const char = String.fromCharCode(event.keyCode || event.which);
    if (!APP_CONSTANTS.PATTERNS.ONLY_LETTERS.test(char)) {
      event.preventDefault();
    }
  }

  allowOnlyNumbers(event: KeyboardEvent, maxLength: number): void {
    const input = event.target as HTMLInputElement;
    const char = String.fromCharCode(event.keyCode || event.which);

    if (
      !APP_CONSTANTS.PATTERNS.ONLY_NUMBERS.test(char) ||
      input.value.length >= maxLength
    ) {
      event.preventDefault();
    }
  }

  async onSubmit(): Promise<void> {
    if (!FormHelper.validateForm(this.clienteForm)) {
      this.notificationService.validationError(
        'Por favor, corrija los errores en el formulario'
      );
      return;
    }

    const clienteData: Cliente = FormHelper.trimFormValues(this.clienteForm);
    await this.agregarCliente(clienteData);
  }

  async agregarCliente(cliente: Cliente): Promise<void> {
    try {
      await this.loadingService.executeWithLoading(
        this.clienteService.addCliente(cliente).toPromise()
      );

      const nombreCompleto = `${cliente.nombre} ${cliente.apellido}`;
      this.notificationService.clienteCreated(nombreCompleto);
      this.handleSuccess();
    } catch (err: any) {
      this.handleError(err);
    }
  }

  private handleSuccess(): void {
    FormHelper.resetForm(this.clienteForm);
    this.router.navigate(['/cliente/listar-clientes']);
  }

  private handleError(err: any): void {
    switch (err.type) {
      case 'DNI_DUPLICADO':
        this.clienteForm.get('dni')?.setErrors({ duplicate: true });
        this.notificationService.showWarning(
          'El DNI ingresado ya existe en el sistema',
          'Cliente ya registrado'
        );
        break;

      case 'VALIDATION_ERROR':
        // Backend puede devolver un objeto con campos específicos
        Object.keys(err.fields || {}).forEach((field) => {
          this.clienteForm
            .get(field)
            ?.setErrors({ backend: err.fields[field] });
        });
        this.notificationService.validationError(
          'Por favor revise los campos indicados'
        );
        break;

      default:
        // El ErrorInterceptor ya maneja la mayoría de errores
        console.error('Error al crear cliente:', err);
        break;
    }
  }

  onCancel(): void {
    FormHelper.resetForm(this.clienteForm);
    this.notificationService.showInfo('Formulario limpiado', 'Información');
  }
  
  // === MÉTODOS PREMIUM ===
  isSubmitting = false;
  
  getFormProgress(): number {
    const totalFields = Object.keys(this.clienteForm.controls).length;
    const validFields = Object.keys(this.clienteForm.controls).filter(
      key => this.clienteForm.get(key)?.valid
    ).length;
    return totalFields > 0 ? (validFields / totalFields) * 100 : 0;
  }
  
  getPremiumFieldClasses(fieldName: string): string {
    const field = this.clienteForm.get(fieldName);
    if (!field) return 'form-control-premium';
    
    let classes = 'form-control-premium';
    if (field.touched) {
      if (field.valid) {
        classes += ' valid';
      } else if (field.invalid) {
        classes += ' invalid';
      }
    }
    return classes;
  }
  
  isFieldValid(fieldName: string): boolean {
    const field = this.clienteForm.get(fieldName);
    return field ? field.valid && field.touched : false;
  }
  
  onFieldFocus(fieldName: string): void {
    const element = document.getElementById(fieldName);
    if (element) {
      const wrapper = element.closest('.input-wrapper');
      if (wrapper) {
        wrapper.classList.add('focused');
      }
    }
  }
  
  onFieldBlur(fieldName: string): void {
    const element = document.getElementById(fieldName);
    if (element) {
      const wrapper = element.closest('.input-wrapper');
      if (wrapper) {
        wrapper.classList.remove('focused');
      }
    }
  }
}