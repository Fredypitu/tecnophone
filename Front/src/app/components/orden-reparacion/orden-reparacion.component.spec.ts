import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrdenReparacionComponent } from './orden-reparacion.component';

describe('OrdenReparacionComponent', () => {
  let component: OrdenReparacionComponent;
  let fixture: ComponentFixture<OrdenReparacionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OrdenReparacionComponent]
    });
    fixture = TestBed.createComponent(OrdenReparacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
