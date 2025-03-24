import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AltaOrdenComponent } from './alta-orden.component';

describe('AltaOrdenComponent', () => {
  let component: AltaOrdenComponent;
  let fixture: ComponentFixture<AltaOrdenComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AltaOrdenComponent]
    });
    fixture = TestBed.createComponent(AltaOrdenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
