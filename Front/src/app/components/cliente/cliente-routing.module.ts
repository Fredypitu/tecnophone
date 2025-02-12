import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClienteComponent } from './cliente.component';
import { AltaClienteComponent } from './alta-cliente/alta-cliente.component';
import { ListarClientesComponent } from './listar-clientes/listar-clientes.component';

const routes: Routes = 
[
  { path: '' , component: ClienteComponent },
  { path: 'alta-cliente' , component: AltaClienteComponent },
  { path: 'listar-clientes' , component: ListarClientesComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ClienteRoutingModule { }
