import { TestBed } from '@angular/core/testing';

import { Encadrants } from './encadrants';

describe('Encadrants', () => {
  let service: Encadrants;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Encadrants);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
