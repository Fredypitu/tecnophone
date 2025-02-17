import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditClienteDialogComponent } from './edit-cliente-dialog.component';

describe('EditClienteDialogComponent', () => {
  let component: EditClienteDialogComponent;
  let fixture: ComponentFixture<EditClienteDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EditClienteDialogComponent]
    });
    fixture = TestBed.createComponent(EditClienteDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
