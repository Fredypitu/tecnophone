import { Component, Inject, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Cliente } from 'src/app/models/cliente';
import { FormHelper } from 'src/app/helpers/form-helper';
import { CustomValidators } from 'src/app/helpers/custom-validators';
import { APP_CONSTANTS } from 'src/app/shared/constants/app-constants';

@Component({
  selector: 'app-edit-cliente-dialog',
  templateUrl: './edit-cliente-dialog.component.html',
  styleUrls: ['./edit-cliente-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EditClienteDialogComponent implements OnInit {
  editForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EditClienteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { cliente: Cliente },
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.editForm = this.fb.group({
      clienteId: [this.data.cliente.clienteId],
      nombre: [
        this.data.cliente.nombre,
        [
          Validators.required,
          Validators.minLength(APP_CONSTANTS.VALIDATION.NAME.MIN_LENGTH),
          Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH),
          Validators.pattern(APP_CONSTANTS.PATTERNS.ONLY_LETTERS),
        ],
      ],
      apellido: [
        this.data.cliente.apellido,
        [
          Validators.required,
          Validators.minLength(APP_CONSTANTS.VALIDATION.NAME.MIN_LENGTH),
          Validators.maxLength(APP_CONSTANTS.VALIDATION.NAME.MAX_LENGTH),
          Validators.pattern(APP_CONSTANTS.PATTERNS.ONLY_LETTERS),
        ],
      ],
      dni: [
        this.data.cliente.dni,
        [Validators.required, CustomValidators.dniValidator()],
      ],
      email: [
        this.data.cliente.email,
        [
          Validators.required,
          Validators.email,
          Validators.maxLength(APP_CONSTANTS.VALIDATION.EMAIL.MAX_LENGTH),
        ],
      ],
      telefono: [
        this.data.cliente.telefono,
        [Validators.required, CustomValidators.phoneValidator()],
      ],
      direccion: [
        this.data.cliente.direccion,
        [
          Validators.required,
          Validators.maxLength(APP_CONSTANTS.VALIDATION.ADDRESS.MAX_LENGTH),
        ],
      ],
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

  // === MÉTODOS PREMIUM PARA MODAL ===
  
  // Clases premium para campos
  getPremiumFieldClasses(fieldName: string): string {
    const field = this.editForm.get(fieldName);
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
  
  // Verificar si el campo es válido
  isFieldValid(fieldName: string): boolean {
    const field = this.editForm.get(fieldName);
    return field ? field.valid && field.touched : false;
  }
  
  // Eventos de focus y blur para efectos visuales
  onFieldFocus(fieldName: string): void {
    const element = document.getElementById(fieldName);
    if (element) {
      const wrapper = element.closest('.input-wrapper');
      if (wrapper) {
        wrapper.classList.add('focused');
        const border = wrapper.querySelector('.input-border') as HTMLElement;
        if (border) {
          border.style.width = '100%';
        }
      }
    }
  }
  
  onFieldBlur(fieldName: string): void {
    const element = document.getElementById(fieldName);
    if (element) {
      const wrapper = element.closest('.input-wrapper');
      if (wrapper) {
        wrapper.classList.remove('focused');
        const border = wrapper.querySelector('.input-border') as HTMLElement;
        if (border) {
          border.style.width = '0%';
        }
      }
    }
  }
  
  // Método onSave con loading
  async onSave(): Promise<void> {
    if (!FormHelper.validateForm(this.editForm)) {
      this.showValidationErrors();
      return;
    }

    this.isSubmitting = true;
    this.cdr.markForCheck();
    
    try {
      const formData = FormHelper.trimFormValues(this.editForm);
      
      // Simular delay para mostrar loading
      await new Promise(resolve => setTimeout(resolve, 800));
      
      this.dialogRef.close(formData);
    } catch (error) {
      console.error('Error al guardar:', error);
      this.isSubmitting = false;
      this.cdr.markForCheck();
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
  
  private showValidationErrors(): void {
    // Marcar todos los campos como touched
    Object.keys(this.editForm.controls).forEach(key => {
      this.editForm.get(key)?.markAsTouched();
    });
    
    // Agregar animación shake a campos inválidos
    const invalidFields = Object.keys(this.editForm.controls).filter(
      key => this.editForm.get(key)?.invalid
    );
    
    invalidFields.forEach(fieldName => {
      const element = document.getElementById(fieldName);
      if (element) {
        element.classList.add('invalid');
        setTimeout(() => {
          element.classList.remove('invalid');
        }, 500);
      }
    });
    
    this.cdr.markForCheck();
  }
}