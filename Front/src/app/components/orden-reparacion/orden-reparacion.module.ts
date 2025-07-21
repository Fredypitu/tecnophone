import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OrdenReparacionRoutingModule } from './orden-reparacion-routing.module';
import { AltaOrdenComponent } from './alta-orden/alta-orden.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { ReactiveFormsModule  } from '@angular/forms';
import { EstadoOrdenPipe } from 'src/app/pipes/estado-orden.pipe';
import { ListarOrdenesComponent } from './listar-ordenes/listar-ordenes.component';
import { MatDialogModule } from '@angular/material/dialog';

@NgModule({
  declarations: [
    AltaOrdenComponent,
    ListarOrdenesComponent,
    EstadoOrdenPipe
  ],
  imports: [
    CommonModule,
    OrdenReparacionRoutingModule,
    ReactiveFormsModule ,
    MatDatepickerModule,
    MatInputModule,
    MatNativeDateModule,
    MatDialogModule
],
  exports: [
    ListarOrdenesComponent
  ]
})
export class OrdenReparacionModule { }
