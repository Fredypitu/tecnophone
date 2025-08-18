import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { LayoutComponent } from './components/layout/layout.component';
import { authGuard } from './services/auth/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },

  {
    path: '', 
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadChildren: () => import('./components/layout/dashboard/dashboard.module')
          .then(m => m.DashboardModule) 
      },
      { 
        path: 'cliente', 
        loadChildren: () => import('./components/cliente/cliente.module')
          .then(m => m.ClienteModule) 
      },
      { 
        path: 'orden', 
        loadChildren: () => import('./components/orden-reparacion/orden-reparacion.module')
          .then(m => m.OrdenReparacionModule) 
      }
    ]
  },

  { path: '**', redirectTo: '/login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

