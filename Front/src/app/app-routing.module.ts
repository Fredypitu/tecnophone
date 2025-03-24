import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { LayoutComponent } from './components/layout/layout.component';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent  }, 
  { path: 'dashboard' , component: LayoutComponent },
  { path: 'cliente' , loadChildren: () => import('./components/cliente/cliente.module')
  .then(x => x.ClienteModule) },
  { path: 'orden' , loadChildren: () => import('./components/orden-reparacion/orden-reparacion.module')
  .then(x => x.OrdenReparacionModule) },
  { path: '**', redirectTo: '/login', pathMatch: 'full' } 
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
