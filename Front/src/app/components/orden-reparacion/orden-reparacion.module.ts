import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';

import { OrdenReparacionRoutingModule } from './orden-reparacion-routing.module';
import { AltaOrdenComponent } from './alta-orden/alta-orden.component';
import { ReactiveFormsModule  } from '@angular/forms';
import { ListarOrdenesComponent } from './listar-ordenes/listar-ordenes.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { RouterModule } from '@angular/router';
import { OrdenReparacionComponent } from './orden-reparacion.component';

@NgModule({
  declarations: [
    OrdenReparacionComponent,
    AltaOrdenComponent,
    ListarOrdenesComponent,
  ],
  imports: [
    CommonModule,
    OrdenReparacionRoutingModule,
    ReactiveFormsModule ,
    RouterModule,
    SharedModule,
    ScrollingModule
  ],
  exports: [
    ListarOrdenesComponent
  ]
})
export class OrdenReparacionModule { }
