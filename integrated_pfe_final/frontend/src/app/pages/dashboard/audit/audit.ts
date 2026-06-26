import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlanningService } from '../../../services/planning.service';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container-fluid p-4">
      <div class="d-flex justify-content-between align-items-center mb-5 mt-2">
        <div>
          <h1 class="fw-bold m-0 text-primary-deep">Outil de Vérification (Audit)</h1>
          <p class="text-muted mb-0">Analyse de la conformité du planning et équité des affectations.</p>
        </div>
        <button class="btn btn-primary shadow-sm" (click)="loadAudit()">Relancer l'Audit</button>
      </div>

      <!-- État de chargement -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2 text-muted">Analyse en cours...</p>
      </div>

      <!-- Erreur -->
      <div *ngIf="!loading && error" class="alert alert-danger shadow-sm rounded-4 mb-4">
        <i class="bi bi-exclamation-octagon-fill me-2"></i>
        {{ error }}
      </div>

      <div *ngIf="!loading && auditData" class="row g-4">
        <!-- Section Équité des Affectations -->
        <div class="col-md-12">
          <div class="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
            <div class="card-header bg-white border-0 py-3 px-4 d-flex align-items-center">
              <i class="bi bi-person-check fs-4 text-primary me-2"></i>
              <h5 class="fw-bold m-0">Contrôle d'Affectation (Équité)</h5>
            </div>
            <div class="card-body p-0">
              <div *ngIf="auditData.affectations.length === 0" class="p-4 text-center text-success">
                <i class="bi bi-check-circle-fill fs-1"></i>
                <p class="mt-2 fw-bold">Toutes les affectations sont équitables.</p>
              </div>
              <table *ngIf="auditData.affectations.length > 0" class="table table-hover m-0">
                <thead class="table-light">
                  <tr>
                    <th class="px-4">Professeur</th>
                    <th>Étudiants</th>
                    <th>Statut</th>
                    <th class="px-4">Message</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let alert of auditData.affectations">
                    <td class="px-4 fw-bold text-dark">{{ alert.professeur }}</td>
                    <td><span class="badge bg-secondary fs-6">{{ alert.count }}</span></td>
                    <td>
                      <span class="badge" [ngClass]="alert.count < 3 ? 'bg-warning text-dark' : 'bg-danger'">
                        {{ alert.count < 3 ? 'SOUS-CHARGE' : 'SURCHARGE' }}
                      </span>
                    </td>
                    <td class="px-4 text-muted small">{{ alert.message }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Section Anomalies Planning -->
        <div class="col-md-12">
          <div class="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
            <div class="card-header bg-white border-0 py-3 px-4 d-flex align-items-center">
              <i class="bi bi-calendar-x fs-4 text-danger me-2"></i>
              <h5 class="fw-bold m-0">Anomalies du Planning</h5>
            </div>
            <div class="card-body p-0">
              <div *ngIf="auditData.planning.length === 0" class="p-4 text-center text-success">
                <i class="bi bi-shield-check fs-1"></i>
                <p class="mt-2 fw-bold">Aucune anomalie détectée dans le planning.</p>
              </div>
              <table *ngIf="auditData.planning.length > 0" class="table table-hover m-0">
                <thead class="table-light">
                  <tr>
                    <th class="px-4">Type</th>
                    <th>Cible</th>
                    <th>Détails</th>
                    <th class="px-4">Message</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let error of auditData.planning">
                    <td class="px-4">
                      <span class="badge" [ngClass]="{
                        'bg-warning text-dark': error.type === 'pause' || error.type === 'equity_jury',
                        'bg-danger': error.type === 'blocking_error' || error.type.startsWith('conflict')
                      }">
                        {{ error.type === 'blocking_error' ? 'ERREUR CONFIG' : (error.type === 'equity_jury' ? 'ÉQUITÉ JURY' : error.type.toUpperCase()) }}
                      </span>
                    </td>
                    <td class="fw-bold">{{ error.professeur || error.salle || 'N/A' }}</td>
                    <td>
                        <small class="text-muted" *ngIf="error.date">{{ error.date }} <br></small>
                        <span class="badge bg-light text-dark border" *ngIf="error.creneau || error.creneau1">
                            {{ error.creneau || error.creneau1 }}
                        </span>
                        <span *ngIf="error.creneau2"> → {{ error.creneau2 }}</span>
                        <span class="text-muted small" *ngIf="!error.date && !error.creneau && !error.creneau1">-</span>
                    </td>
                    <td class="px-4 text-danger small fw-medium">{{ error.message }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container-fluid { background: #e8edf5; min-height: 100vh; }
    .card { transition: transform 0.2s; }
    .badge { padding: 0.5em 0.8em; border-radius: 6px; }
    .table th { font-weight: 600; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; }
    .text-primary-deep { color: #0a1f44; }
  `]
})
export class AuditComponent implements OnInit {
  auditData: any = null;
  loading = true;
  error: string | null = null;

  constructor(
    private planningService: PlanningService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadAudit();
  }

  loadAudit() {
    this.loading = true;
    this.error = null;
    this.planningService.getAudit().subscribe({
      next: (res) => {
        this.auditData = res;
        this.loading = false;
        this.cdr.detectChanges(); // Forcer la détection des changements
      },
      error: (err) => {
        console.error('Audit error:', err);
        this.error = "Impossible de récupérer l'audit. Vérifiez que le serveur backend est lancé.";
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
