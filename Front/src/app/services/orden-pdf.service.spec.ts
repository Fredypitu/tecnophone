import { TestBed } from '@angular/core/testing';

import { OrdenPdfService } from './orden-pdf.service';

describe('OrdenPdfService', () => {
  let service: OrdenPdfService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OrdenPdfService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
