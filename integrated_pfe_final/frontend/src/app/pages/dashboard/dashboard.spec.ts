import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component'; // Changé Dashboard en DashboardComponent

describe('DashboardComponent', () => { // Changé ici aussi
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      // Puisque c'est un composant Standalone, on l'ajoute dans imports
      imports: [DashboardComponent], 
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // Ajouté pour déclencher la détection de changements initiale
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});