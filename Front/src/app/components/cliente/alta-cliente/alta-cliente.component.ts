import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Cliente } from 'src/app/models/cliente';
import { ClienteService } from 'src/app/services/cliente-service/cliente.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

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
    private toastr: ToastrService,
    private router: Router
  ) {
    this.clienteForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.clienteForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)]],
      apellido: ['', [Validators.required,Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)]],
      dni: ['', [Validators.required,Validators.pattern(/^\d{7,8}$/)]],
      telefono: ['', [Validators.required,Validators.pattern(/^\d{7,15}$/)]],
      direccion: [ '', [Validators.required,Validators.maxLength(20)]],
      email: ['', [Validators.required,Validators.email]]
    });
  }

  get f() {
    return this.clienteForm.controls;
  }

  allowOnlyLetters(event: KeyboardEvent): void {
    const char = String.fromCharCode(event.keyCode || event.which);
    const pattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!pattern.test(char)) {
      event.preventDefault();
    }
  }

  allowOnlyNumbers(event: KeyboardEvent, maxLength: number): void {
    const input = event.target as HTMLInputElement;
    const char = String.fromCharCode(event.keyCode || event.which);
    const pattern = /^[0-9]+$/;

    if (!pattern.test(char) || (input.value.length >= maxLength)) {
      event.preventDefault();
    }
  }

  onSubmit(): void {
    if (this.clienteForm.invalid) {
      this.markFormAsTouched();
      return;
    }
    const clienteData: Cliente = this.clienteForm.value;
    this.agregarCliente(clienteData);
  }

  private markFormAsTouched(): void {
    Object.values(this.clienteForm.controls).forEach(control => control.markAsTouched());
  }

  agregarCliente(cliente: Cliente): void {
    this.clienteService.addCliente(cliente).subscribe({
      next: () => {
        this.toastr.success('Cliente agregado con éxito', 'Alta nuevo cliente', {
          positionClass: 'toast-bottom-full-width',
        });
        this.handleSuccess();
      },
      error: (err) => this.handleError(err)
    });
  }

  private handleSuccess(): void {
    this.clienteForm.reset();
    this.router.navigate(['/cliente/listar-clientes']);
  }

private handleError(err: any): void {
  switch (err.type) {
    case 'DNI_DUPLICADO':
      this.toastr.warning('El DNI ingresado ya existe en el sistema', 'Cliente ya registrado', {
        positionClass: 'toast-bottom-full-width',
      });
      this.clienteForm.get('dni')?.setErrors({ duplicate: true });
      break;

    case 'VALIDATION_ERROR':
      // Backend puede devolver un objeto con campos específicos
      Object.keys(err.fields || {}).forEach(field => {
        this.clienteForm.get(field)?.setErrors({ backend: err.fields[field] });
      });
      this.toastr.warning('Por favor revise los campos indicados', 'Error de validación', {
        positionClass: 'toast-bottom-full-width',
      });
      break;

    default:
      this.toastr.error(err.message || 'Ocurrió un error inesperado, por favor intente de nuevo', 'Error', {
        positionClass: 'toast-bottom-full-width',
      });
      break;
  }
}

  onCancel(): void {
    this.clienteForm.reset();
  }
}


