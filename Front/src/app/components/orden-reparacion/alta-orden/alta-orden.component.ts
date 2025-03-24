import { OrdenReparacion } from './../../../models/ordenReparacion';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { OrdenReparacionService } from 'src/app/services/orden-service/ordenReparacion.service';

@Component({
  selector: 'app-alta-orden',
  templateUrl: './alta-orden.component.html',
  styleUrls: ['./alta-orden.component.scss']
})
export class AltaOrdenComponent  implements OnInit {
  ordenForm: FormGroup;
  tipoOrden: string = '';
  clientId: string | null = null;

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
      this.clientId = params['clientId'] || '';
    });
    this.initForm();
  }

  private initForm(): void {
    this.ordenForm = this.fb.group({
      fechaIngreso: [this.getCurrentDate()],
      precio: [''],
      estado: [''],
      presupuesto: [''],
      seña: [''],
      clienteId: [this.clientId],
      tipoOrden: [0],
      empresa: [''],
      chip: [false],
      tarjetaSD: [false],
      pin: [''],
      patron: [''],
      marcaCelular: [''],
      modeloCelular: [''],
      versionCelular: [''],
      enciende: [false],
      diagnosticoCelular: [''],
      diagnosticoPC: [''],
      marcaPC: [''],
      modeloPC: [''],
      versionPC: ['']
  })};


    get f() {
      return this.ordenForm.controls;
    }
  
    onSubmit(): void {
      if (this.ordenForm.invalid) {
        this.markFormAsTouched();
        return;
      }
      
      const ordenData: OrdenReparacion = this.ordenForm.value;
      this.agregarOrdenReparacion(ordenData);
    }

    private markFormAsTouched(): void {
      Object.values(this.ordenForm.controls).forEach(control => {
        control.markAsTouched();
      });
    }

    agregarOrdenReparacion(ordenReparacion: OrdenReparacion): void {
      this.OrdenReparacionService.addCliente(ordenReparacion).subscribe({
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
      // Aquí puedes agregar redirección si es necesario
    }

    private handleError(err: any): void {
/*       if (err.type === 'DNI_DUPLICADO') {
        this.toastr.warning(err.message, 'El Cliente ya existe', {
          positionClass: 'toast-bottom-full-width',
        });
        this.ordenForm.get('dni')?.setErrors({ duplicate: true });
      } else {
        this.toastr.error(err.message || 'Error desconocido', 'Error', {
          positionClass: 'toast-bottom-full-width',
        });
      } */
    }

  getCurrentDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Meses van de 0 a 11
    const day = String(today.getDate()).padStart(2, '0');
    return `${day}-${month}-${year}`;
  }

  onTipoOrdenChange(event: any) {
    this.tipoOrden = event.target.value;
  }

  onCancel(): void {
    this.ordenForm.reset();
  }
}
