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
