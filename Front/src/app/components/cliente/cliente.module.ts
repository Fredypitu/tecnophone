import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ClienteRoutingModule } from './cliente-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AltaClienteComponent } from './alta-cliente/alta-cliente.component';
import { ListarClientesComponent } from './listar-clientes/listar-clientes.component';
import { SharedModule } from 'src/app/shared/shared.module';


@NgModule({
  declarations: [
    AltaClienteComponent,
    ListarClientesComponent,
  ],
  imports: [
    CommonModule,
    ClienteRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    SharedModule
  ]
})
export class ClienteModule { }
