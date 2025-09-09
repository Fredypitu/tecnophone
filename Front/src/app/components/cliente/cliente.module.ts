import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollingModule } from '@angular/cdk/scrolling';

import { ClienteRoutingModule } from './cliente-routing.module';
import { ReactiveFormsModule } from '@angular/forms';
import { AltaClienteComponent } from './alta-cliente/alta-cliente.component';
import { ListarClientesComponent } from './listar-clientes/listar-clientes.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ClienteComponent } from './cliente.component';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [
    ClienteComponent,
    AltaClienteComponent,
    ListarClientesComponent,
  ],
  imports: [
    CommonModule,
    ClienteRoutingModule,
    RouterModule,
    ReactiveFormsModule,
    SharedModule,
    ScrollingModule
  ]
})
export class ClienteModule { }
