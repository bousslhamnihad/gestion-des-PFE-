import { TestBed } from '@angular/core/testing';
import { ConvocationsComponent } from './convocations';

describe('ConvocationsComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ConvocationsComponent]
    });
  });

  it('should be created', () => {
    const fixture = TestBed.createComponent(ConvocationsComponent);
    expect(fixture).toBeTruthy();
  });
});