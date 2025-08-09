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
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', Validators.required],
      dni: ['', [Validators.required, Validators.pattern(/^\d{7,8}$/)]],
      telefono: ['', [Validators.required, Validators.pattern(/^\+?\d{7,15}$/)]],
      direccion: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get f() {
    return this.clienteForm.controls;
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
    Object.values(this.clienteForm.controls).forEach(control => {
      control.markAsTouched();
    });
  }

  agregarCliente(cliente: Cliente): void {
    this.clienteService.addCliente(cliente).subscribe({
      next: (nuevoCliente) => {
        this.toastr.success('Cliente agregado con éxito', 'Alta nuevo cliente', {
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
    this.clienteForm.reset();
    this.router.navigate(['/cliente/listar-clientes']);
  }

  private handleError(err: any): void {
    if (err.type === 'DNI_DUPLICADO') {
      this.toastr.warning(err.message, 'El Cliente ya existe', {
        positionClass: 'toast-bottom-full-width',
      });
      this.clienteForm.get('dni')?.setErrors({ duplicate: true });
    } else {
      this.toastr.error(err.message || 'Error desconocido', 'Error', {
        positionClass: 'toast-bottom-full-width',
      });
    }
  }

  onCancel(): void {
    this.clienteForm.reset();
  }
}


