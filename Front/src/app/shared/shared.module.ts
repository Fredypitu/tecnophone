import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedRoutingModule } from './shared-routing.module';
import { LoadingComponent } from './loading/loading.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EditClienteDialogComponent } from './edit-cliente-dialog/edit-cliente-dialog.component';
import { EditOrdenDialogComponent } from './edit-orden-dialog/edit-orden-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';

@NgModule({
  declarations: [
    LoadingComponent,
    EditClienteDialogComponent,
    EditOrdenDialogComponent,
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
    EditOrdenDialogComponent
  ],
})
export class SharedModule { }
