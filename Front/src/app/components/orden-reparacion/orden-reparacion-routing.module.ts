import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OrdenReparacionComponent } from './orden-reparacion.component';
import { AltaOrdenComponent } from './alta-orden/alta-orden.component';

const routes: Routes = 
[
  { path: '' , component: OrdenReparacionComponent },
  { path: 'alta-orden', component: AltaOrdenComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OrdenReparacionRoutingModule { }