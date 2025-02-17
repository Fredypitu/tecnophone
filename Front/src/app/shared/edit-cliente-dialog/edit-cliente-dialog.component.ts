// edit-cliente-dialog.component.ts
import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Cliente } from 'src/app/models/cliente';

@Component({
  selector: 'app-edit-cliente-dialog',
  templateUrl: './edit-cliente-dialog.component.html',
  styleUrls: ['./edit-cliente-dialog.component.scss']
})
export class EditClienteDialogComponent implements OnInit {
  editForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EditClienteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { cliente: Cliente }
  ) {}

  ngOnInit(): void {
    this.editForm = this.fb.group({
      clienteId: [this.data.cliente.clienteId],
      nombre: [this.data.cliente.nombre, Validators.required],
      apellido: [this.data.cliente.apellido, Validators.required],
      dni: [this.data.cliente.dni, Validators.required],
      email: [this.data.cliente.email, [Validators.required, Validators.email]],
      telefono: [this.data.cliente.telefono, Validators.required],
      direccion: [this.data.cliente.direccion, Validators.required]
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