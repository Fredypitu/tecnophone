import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedRoutingModule } from './shared-routing.module';
import { LoadingComponent } from './loading/loading.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EditClienteDialogComponent } from './edit-cliente-dialog/edit-cliente-dialog.component';
import { EditOrdenDialogComponent } from './edit-orden-dialog/edit-orden-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { FooterComponent } from '../components/layout/footer/footer.component';
import { SidebarComponent } from '../components/layout/sidebar/sidebar.component';
import { LazyImageDirective } from './directives/lazy-image.directive';

@NgModule({
  declarations: [
    LoadingComponent,
    EditClienteDialogComponent,
    EditOrdenDialogComponent,
    SidebarComponent,
    FooterComponent,
    LazyImageDirective,
  ],
  imports: [
    CommonModule,
    SharedRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
  ],
  exports:[
    LoadingComponent,
    ReactiveFormsModule,
    FormsModule,
    EditClienteDialogComponent,
    EditOrdenDialogComponent,
    SidebarComponent,
    FooterComponent,
    LazyImageDirective,
  ],
})
export class SharedModule { }
