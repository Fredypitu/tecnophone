import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditOrdenDialogComponent } from './edit-orden-dialog.component';

describe('EditOrdenDialogComponent', () => {
  let component: EditOrdenDialogComponent;
  let fixture: ComponentFixture<EditOrdenDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EditOrdenDialogComponent]
    });
    fixture = TestBed.createComponent(EditOrdenDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});