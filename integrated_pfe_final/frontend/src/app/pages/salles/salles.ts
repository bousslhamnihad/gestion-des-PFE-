import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SalleService } from '../../services/salle.service';

@Component({
  selector: 'app-salles',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card shadow-sm p-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="mb-0">🏫 Gestion des Salles</h4>
        <div>
          <input type="file" #fileInput (change)="autoImport($event)" hidden accept=".xlsx,.xls,.csv">
          <button class="btn btn-outline-success" (click)="fileInput.click()">
            📥 Importer Excel
          </button>
        </div>
      </div>

      <div class="alert alert-success" *ngIf="successMsg">✅ {{ successMsg }}</div>
      <div class="alert alert-danger" *ngIf="errorMsg">❌ {{ errorMsg }}</div>

      <div class="table-responsive">
        <table class="table table-hover align-middle border">
          <thead class="table-light">
            <tr>
              <th>Nom</th>
              <th>Bloc</th>
              <th>Capacité</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let s of salles">
              <td class="fw-bold">{{ s.nom }}</td>
              <td>{{ s.bloc }}</td>
              <td><span class="badge bg-secondary">{{ s.capacite }}</span></td>
            </tr>
            <tr *ngIf="salles.length === 0">
              <td colspan="3" class="text-center text-muted py-4">Aucune salle trouvée.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class SallesPage implements OnInit {
  salles: any[] = [];
  successMsg = '';
  errorMsg = '';

  constructor(private salleService: SalleService) {}

  ngOnInit() {
    this.loadSalles();
  }

  loadSalles() {
    this.salleService.getSalles().subscribe({
      next: (res) => this.salles = res,
      error: () => this.errorMsg = 'Erreur de chargement des salles.'
    });
  }

  autoImport(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.successMsg = '';
    this.errorMsg = '';

    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    this.salleService.importExcel(formData).subscribe({
      next: (res) => {
        this.successMsg = res.message || 'Importation réussie !';
        this.loadSalles();
        input.value = '';
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Erreur lors de l\'importation.';
        input.value = '';
      }
    });
  }
}
