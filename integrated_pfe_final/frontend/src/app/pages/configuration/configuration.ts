import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentsService } from '../../services/students';
import { PlanningService } from '../../services/planning.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-configuration',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4 position-relative">
      <!-- Modal de Succès Stylisé -->
      <div class="custom-modal-overlay" *ngIf="showSuccessModal">
        <div class="custom-modal-card shadow-lg border-0 text-center p-5">
          <div class="success-icon mb-4">
            <i class="bi bi-check-circle-fill text-success" style="font-size: 80px;"></i>
          </div>
          <h2 class="fw-bold mb-3">Opération Réussie !</h2>
          <p class="text-muted mb-4 fs-5">
            {{ modalMessage }}
          </p>
          <button class="btn btn-primary btn-lg px-5 rounded-pill shadow" (click)="goToExport()">
            Accéder à l'Espace Exportation <i class="bi bi-arrow-right ms-2"></i>
          </button>
        </div>
      </div>

      <div class="row mb-4">
        <div class="col-12">
          <div class="phase-header shadow-sm border-0 rounded-4 overflow-hidden mb-4">
            <div class="card-body p-5 text-center text-white">
              <h1 class="display-5 fw-bold mb-2">Importation et configuration</h1>
              <p class="lead mb-0 opacity-75">Importez votre fichier Excel unique contenant toutes les données et configurations.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="card shadow-lg border-0 border-top border-5 border-primary p-4 rounded-4">
            <div class="card-body">
              <div class="text-center mb-4">
                <div class="icon-box bg-primary-subtle text-primary mx-auto mb-3 rounded-circle" style="width: 80px; height: 80px; display: flex; align-items: center; justify-content: center;">
                  <i class="bi bi-file-earmark-excel-fill" style="font-size: 40px;"></i>
                </div>
                <h3 class="fw-bold text-dark">Configuration & Lancement</h3>
                <p class="text-muted">Sélectionnez le classeur Excel et gérez l'importation puis la génération du planning.</p>
              </div>

              <!-- Rappel des feuilles requises -->
              <div class="bg-light p-3 rounded-3 mb-4 border-start border-3 border-info">
                <h5 class="fw-bold text-info mb-2 small text-uppercase"><i class="bi bi-info-circle-fill me-2"></i> Structure requise du fichier Excel :</h5>
                <ul class="mb-2 text-muted small" style="list-style-type: square; padding-left: 20px;">
                  <li><strong>etudiants</strong> : colonnes <code>nom</code>, <code>prenom</code>, <code>filiere</code>, <code>email</code>.</li>
                  <li><strong>profs</strong> : colonnes <code>nom</code>, <code>prenom</code>, <code>spécialité</code>.</li>
                  <li><strong>configs</strong> : <code>date de début</code>, <code>nombre de jours</code>, <code>durée par soutenance</code>, <code>écart max jury</code> (optionnel, défaut: 2).</li>
                  <li><strong>salles</strong> : liste de vos salles de soutenance.</li>
                </ul>
                <div class="alert alert-warning mb-0 py-2 px-3 small border-0 rounded-2">
                  <i class="bi bi-lightbulb-fill me-1 text-warning"></i>
                  <strong>Configs vides ?</strong> Si vous laissez l'onglet <code>configs</code> sans valeurs, le système utilisera automatiquement les valeurs par défaut du seeder
                  (dates : <strong>15 et 16 juin 2026</strong>, durée : <strong>60 min</strong>).
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label fw-bold text-secondary">Fichier Excel Unique (.xlsx, .xls) :</label>
                <input type="file" class="form-control form-control-lg border-2" (change)="onFileSelected($event)" accept=".xlsx,.xls">
              </div>

              <div class="d-flex flex-column gap-3">
                <!-- Bouton 1 : Importation -->
                <button class="btn btn-primary btn-lg w-100 py-3 shadow rounded-pill fw-bold" (click)="importDataOnly()" [disabled]="importLoading || generateLoading || !selectedFile">
                  <span *ngIf="!importLoading"><i class="bi bi-file-earmark-arrow-up-fill me-2"></i> IMPORTER LES DONNÉES</span>
                  <span *ngIf="importLoading" class="spinner-border spinner-border-sm me-2"></span>
                  <span *ngIf="importLoading">Importation et affectation en cours...</span>
                </button>

                <!-- Message de succès après import -->
                <div *ngIf="importedSuccessfully" class="alert alert-info border-0 shadow-sm rounded-3 py-3 px-4 d-flex align-items-center mb-0">
                  <i class="bi-check-circle-fill text-info fs-4 me-3"></i>
                  <div>
                    <strong class="text-dark">Données Excel sauvegardées en BDD !</strong><br>
                    <span class="text-muted small">Vous pouvez à présent générer le planning ci-dessous.</span>
                  </div>
                </div>

                <!-- Bouton 2 : Génération de Planning -->
                <button class="btn btn-success btn-lg w-100 py-3 shadow rounded-pill fw-bold text-white" (click)="generatePlanning()" [disabled]="importLoading || generateLoading">
                  <span *ngIf="!generateLoading"><i class="bi bi-calendar-range-fill me-2"></i> GÉNÉRER LE PLANNING</span>
                  <span *ngIf="generateLoading" class="spinner-border spinner-border-sm me-2"></span>
                  <span *ngIf="generateLoading">Génération et re-shuffle du planning...</span>
                </button>
                
                <div class="alert alert-warning mb-0 py-2 px-3 small border-0 rounded-2 text-center">
                  <i class="bi bi-exclamation-triangle-fill me-1 text-warning"></i>
                  <strong>Attention :</strong> Générer le planning écrasera le planning existant pour l'année universitaire active.
                </div>
              </div>

              <!-- Notifications -->
              <div *ngIf="statusMessage" class="alert alert-success mt-4 mb-0 border-0 shadow-sm">
                <i class="bi bi-check-circle-fill me-2"></i> {{ statusMessage }}
              </div>
              <div *ngIf="errorMessage" class="alert alert-danger mt-4 mb-0 border-0 shadow-sm">
                <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ errorMessage }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .phase-header {
      background: linear-gradient(135deg, #0a1f44 0%, #1e40af 100%);
      color: #ffffff !important;
    }
    .phase-header h1 {
      color: #ffffff !important;
    }
    .phase-header p {
      color: rgba(255, 255, 255, 0.85) !important;
    }
    .card { border-radius: 16px; }
    .custom-modal-overlay {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.6); backdrop-filter: blur(8px);
      z-index: 9999; display: flex; align-items: center; justify-content: center;
      animation: fadeIn 0.3s ease;
    }
    .custom-modal-card {
      background: white; border-radius: 20px; max-width: 500px; width: 90%;
      transform: scale(0.9); animation: popIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes popIn { to { transform: scale(1); } }
  `]
})
export class ConfigurationPage {
  private studentsService = inject(StudentsService);
  private planningService = inject(PlanningService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  selectedFile: File | null = null;
  importLoading = false;
  generateLoading = false;
  importedSuccessfully = false;
  statusMessage = '';
  errorMessage = '';
  showSuccessModal = false;
  modalMessage = '';

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    this.statusMessage = '';
    this.errorMessage = '';
    this.importedSuccessfully = false;
  }

  importDataOnly() {
    if (!this.selectedFile) return;

    this.importLoading = true;
    this.statusMessage = '';
    this.errorMessage = '';
    this.importedSuccessfully = false;
    this.cdr.detectChanges();

    this.studentsService.importCentralizedOnly(this.selectedFile).subscribe({
      next: (res: any) => {
        this.importLoading = false;
        this.selectedFile = null;
        this.importedSuccessfully = true;
        this.statusMessage = res.message || "Importation des données réussie !";
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Import error:', err);
        this.errorMessage = err.error?.error || "Erreur lors de l'importation.";
        this.importLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  generatePlanning() {
    this.generateLoading = true;
    this.statusMessage = '';
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.planningService.genererPlanning().subscribe({
      next: (res: any) => {
        this.generateLoading = false;
        this.modalMessage = "Le planning des soutenances a été généré avec succès et re-shufflé de manière optimale !";
        this.showSuccessModal = true;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Generation error:', err);
        this.errorMessage = err.error?.error || "Erreur lors du calcul et de la génération du planning.";
        this.generateLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goToExport() {
    this.router.navigate(['/dashboard/export']);
  }
}
