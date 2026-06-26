import { TestBed, ComponentFixture } from '@angular/core/testing';
import { DocumentsComponent } from './documents';

describe('DocumentsComponent', () => {
  let fixture: ComponentFixture<DocumentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentsComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(DocumentsComponent);
  });

  it('should be created', () => {
    expect(fixture).toBeTruthy();
  });
});