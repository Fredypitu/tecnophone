// edit-cliente-dialog.component.ts
import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OrdenReparacion } from 'src/app/models/ordenReparacion';
import { EstadoOrden } from 'src/app/models/estadoOrden';

@Component({
  selector: 'app-edit-orden-dialog',
  templateUrl: './edit-orden-dialog.component.html',
  styleUrls: ['./edit-orden-dialog.component.scss']
})
export class EditOrdenDialogComponent implements OnInit {
  editForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<EditOrdenDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { orden: OrdenReparacion }
  ) {}

  ngOnInit(): void {
    this.editForm = this.fb.group({
      fechaEgreso: [this.data.orden.fechaEgreso],
      EstadoOrden: [this.data.orden.estado],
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