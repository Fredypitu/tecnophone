import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard.component';
import { AltaClienteComponent } from '../../cliente/alta-cliente/alta-cliente.component';
import { ListarClientesComponent } from '../../cliente/listar-clientes/listar-clientes.component';
import { AltaOrdenComponent } from '../../orden-reparacion/alta-orden/alta-orden.component';
import { ListarOrdenesComponent } from '../../orden-reparacion/listar-ordenes/listar-ordenes.component';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
    children: [
      { path: 'cliente/alta-cliente', component: AltaClienteComponent },
      { path: 'cliente/listar-clientes', component: ListarClientesComponent },
      { path: 'orden/alta-orden', component: AltaOrdenComponent },
      { path: 'orden/listar-ordenes', component: ListarOrdenesComponent },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule {}
