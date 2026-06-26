import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FiliereService } from '../../services/filiere.service';

@Component({
  selector: 'app-filieres',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card shadow-sm p-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h4 class="mb-0">📚 Gestion des Filières</h4>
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
              <th>Code</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let f of filieres">
              <td class="fw-bold">{{ f.nom }}</td>
              <td><span class="badge bg-primary">{{ f.code }}</span></td>
            </tr>
            <tr *ngIf="filieres.length === 0">
              <td colspan="2" class="text-center text-muted py-4">Aucune filière trouvée.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class FilieresPage implements OnInit {
  filieres: any[] = [];
  successMsg = '';
  errorMsg = '';

  constructor(private filiereService: FiliereService) {}

  ngOnInit() {
    this.loadFilieres();
  }

  loadFilieres() {
    this.filiereService.getFilieres().subscribe({
      next: (res) => this.filieres = res,
      error: () => this.errorMsg = 'Erreur de chargement des filières.'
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

    this.filiereService.importExcel(formData).subscribe({
      next: (res) => {
        this.successMsg = res.message || 'Importation réussie !';
        this.loadFilieres();
        input.value = '';
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Erreur lors de l\'importation.';
        input.value = '';
      }
    });
  }
}
