import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PlanningService } from '../../../services/planning.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container-fluid p-4">
      <div class="d-flex justify-content-between align-items-center mb-5 mt-2">
        <div>
          <h1 class="fw-bold m-0 text-primary-deep">Tableau de Bord</h1>
          <p class="text-muted mb-0">Indicateurs de performance et statistiques du projet.</p>
        </div>
        <button class="btn btn-primary shadow-sm" (click)="loadData()">Actualiser les données</button>
      </div>

      <!-- État de chargement -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2 text-muted">Chargement des statistiques...</p>
      </div>

      <!-- Cartes KPI (Indicateurs clés) -->
      <div class="row g-4 mb-5" *ngIf="!loading && stats">
        <div class="col-md-3">
          <div class="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white border-start border-4 border-primary">
            <div class="d-flex align-items-center">
              <div class="rounded-circle p-3 me-3 bg-primary bg-opacity-10 text-primary">
                <i class="bi bi-people fs-4"></i>
              </div>
              <div>
                <div class="text-muted small fw-medium">Étudiants</div>
                <div class="fs-3 fw-bold">{{ stats.counts.etudiants }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white border-start border-4 border-primary">
            <div class="d-flex align-items-center">
              <div class="rounded-circle p-3 me-3 bg-primary bg-opacity-10 text-primary">
                <i class="bi bi-calendar-check fs-4"></i>
              </div>
              <div>
                <div class="text-muted small fw-medium">Soutenances</div>
                <div class="fs-3 fw-bold">{{ stats.counts.soutenances }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white border-start border-4 border-primary">
            <div class="d-flex align-items-center">
              <div class="rounded-circle p-3 me-3 bg-primary bg-opacity-10 text-primary">
                <i class="bi bi-exclamation-triangle fs-4"></i>
              </div>
              <div>
                <div class="text-muted small fw-medium">Conflits</div>
                <div class="fs-3 fw-bold">{{ stats.total_conflicts }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card border-0 shadow-sm rounded-4 p-3 h-100 bg-white border-start border-4 border-primary">
            <div class="d-flex align-items-center">
              <div class="rounded-circle p-3 me-3 bg-primary bg-opacity-10 text-primary">
                <i class="bi bi-door-open fs-4"></i>
              </div>
              <div>
                <div class="text-muted small fw-medium">Salles</div>
                <div class="fs-3 fw-bold">{{ stats.counts.salles }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Section des graphiques restants (Filière, Salles, Calendrier) -->
      <div class="row g-4" *ngIf="!loading && stats">
        <div class="col-md-6">
          <div class="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h5 class="fw-bold mb-4 text-secondary">Soutenances par Filière</h5>
            <div style="height: 300px; position: relative;">
                <canvas #filiereChart></canvas>
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
            <h5 class="fw-bold mb-4 text-secondary">Occupation des Salles (%)</h5>
            <div style="height: 300px; position: relative;">
                <canvas #salleChart></canvas>
            </div>
          </div>
        </div>
      </div>
      
      <div class="row g-4 mt-2 mb-4" *ngIf="!loading && stats">
        <div class="col-md-12">
          <div class="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h5 class="fw-bold mb-4 text-secondary">Évolution Temporelle (Soutenances / Jour)</h5>
            <div style="height: 300px; position: relative;">
                <canvas #jourChart></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Tableau Récapitulatif Exhaustif des Enseignants -->
      <div class="row g-4 mt-2 mb-5" *ngIf="!loading && stats">
        <div class="col-md-12">
          <div class="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
              <div>
                <h5 class="fw-bold m-0 text-secondary">Tableau Récapitulatif des Enseignants</h5>
                <p class="text-muted small mb-0">Liste complète de tous les enseignants avec leur charge de jury et d'encadrement.</p>
              </div>
              <div class="input-group" style="max-width: 300px;">
                <span class="input-group-text bg-light border-end-0 text-muted">
                  <i class="bi bi-search"></i>
                </span>
                <input 
                  type="text" 
                  class="form-control bg-light border-start-0 ps-0" 
                  placeholder="Rechercher un enseignant..." 
                  (input)="filterProfs($event)"
                />
              </div>
            </div>

            <div class="table-responsive" style="max-height: 500px; overflow-y: auto;">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light text-secondary sticky-top">
                  <tr>
                    <th>Enseignant</th>
                    <th class="text-center">Soutenances (Jury)</th>
                    <th class="text-center">Étudiants Encadrés</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let prof of filteredProfs">
                    <td class="fw-medium text-dark">{{ prof.nom }}</td>
                    <td class="text-center">
                      <span class="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold">
                        {{ prof.total }}
                      </span>
                    </td>
                    <td class="text-center">
                      <span class="badge bg-info bg-opacity-10 text-info px-3 py-2 rounded-pill fw-bold">
                        {{ prof.count }}
                      </span>
                    </td>
                  </tr>
                  <tr *ngIf="filteredProfs.length === 0">
                    <td colspan="3" class="text-center py-4 text-muted">
                      Aucun enseignant trouvé pour cette recherche.
                    </td>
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
  /* Fond gris-bleu clair pour la page stats */
  .container-fluid {
    background: #e8edf5;
    min-height: 100vh;
  }

  /* Animation des cartes au survol */
  .card {
    transition: all 0.2s;
  }
  .card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(10, 31, 68, 0.12) !important;
  }
`]
})
export class StatsComponent implements OnInit {
  // Canevas pour le dessin des différents graphiques avec Chart.js
  @ViewChild('filiereChart') filiereCanvas!: ElementRef;
  @ViewChild('salleChart') salleCanvas!: ElementRef;
  @ViewChild('jourChart') jourCanvas!: ElementRef;

  // Données des statistiques récupérées depuis l'API backend
  stats: any = null;
  // Indicateur d'état de chargement des données
  loading = true;
  // Liste des instances des graphiques Chart.js actifs pour leur destruction/re-création
  charts: Chart[] = [];
  // Liste complète de tous les enseignants (fusion des charges de jury et d'encadrement)
  allProfs: any[] = [];
  // Liste filtrée des enseignants selon la recherche de l'utilisateur
  filteredProfs: any[] = [];

  constructor(
    private planningService: PlanningService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadData();
  }

  /**
   * Récupère les données statistiques depuis l'API backend et prépare la structure
   * nécessaire pour les graphiques et le tableau récapitulatif des enseignants.
   */
  loadData() {
    this.loading = true;
    this.stats = null;
    this.allProfs = [];
    this.filteredProfs = [];
    
    this.planningService.getStats().subscribe({
      next: (res) => {
        this.stats = res;
        this.loading = false;

        // Fusion des ensembles 'charge_professeurs' (jurys) et 'encadrement_professeurs' (encadrants)
        // afin de dresser la liste unique de tous les enseignants et leurs indicateurs
        const profMap = new Map<string, any>();

        if (this.stats.charge_professeurs) {
          this.stats.charge_professeurs.forEach((p: any) => {
            profMap.set(p.nom, { nom: p.nom, total: p.total, count: 0 });
          });
        }

        if (this.stats.encadrement_professeurs) {
          this.stats.encadrement_professeurs.forEach((p: any) => {
            if (profMap.has(p.nom)) {
              profMap.get(p.nom).count = p.count;
            } else {
              profMap.set(p.nom, { nom: p.nom, total: 0, count: p.count });
            }
          });
        }

        // Conversion de la Map en tableau et tri alphabétique par nom d'enseignant
        this.allProfs = Array.from(profMap.values()).sort((a, b) => a.nom.localeCompare(b.nom));
        this.filteredProfs = [...this.allProfs];

        // Forcer Angular à détecter les modifications avant le rendu des graphiques
        this.cdr.detectChanges();
        setTimeout(() => this.renderCharts(), 100);
      },
      error: (err) => {
        console.error('Erreur lors du chargement des statistiques :', err);
        this.loading = false;
        alert('Impossible de charger les statistiques. Vérifiez la connexion au serveur.');
      }
    });
  }

  /**
   * Initialise et rend les graphiques Chart.js (Filières, Occupation Salles, Évolution par Jour).
   */
  renderCharts() {
    // Nettoyer les anciennes instances de graphiques pour éviter les fuites de mémoire et superpositions
    this.charts.forEach(c => c.destroy());
    this.charts = [];

    if (!this.stats) return;

    try {
      // 1. Rendu du graphique circulaire pour les soutenances par filière
      if (this.filiereCanvas) {
        this.charts.push(new Chart(this.filiereCanvas.nativeElement, {
          type: 'doughnut',
          data: {
            labels: this.stats.soutenances_par_filiere.map((f: any) => f.filiere_nom),
            datasets: [{
              data: this.stats.soutenances_par_filiere.map((f: any) => f.count),
              backgroundColor: ['#0a1f44', '#1e40af', '#3b82f6', '#60a5fa', '#93c5fd']
            }]
          },
          options: { maintainAspectRatio: false }
        }));
      }

      // 2. Rendu du graphique à barres pour l'occupation des salles en pourcentage
      if (this.salleCanvas) {
        this.charts.push(new Chart(this.salleCanvas.nativeElement, {
          type: 'bar',
          data: {
            labels: this.stats.occupation_salles.map((s: any) => s.salle),
            datasets: [{
              label: 'Taux (%)',
              data: this.stats.occupation_salles.map((s: any) => s.taux),
              backgroundColor: '#0a1f44'
            }]
          },
          options: { maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } } }
        }));
      }

      // 3. Rendu de la courbe de tendance pour la répartition temporelle des soutenances par jour
      if (this.jourCanvas) {
        this.charts.push(new Chart(this.jourCanvas.nativeElement, {
          type: 'line',
          data: {
            labels: this.stats.repartition_par_jour.map((j: any) => j.date),
            datasets: [{
              label: 'Soutenances',
              data: this.stats.repartition_par_jour.map((j: any) => j.count),
              borderColor: '#0a1f44',
              tension: 0.3,
              fill: true,
              backgroundColor: 'rgba(30, 64, 175, 0.1)'
            }]
          },
          options: { maintainAspectRatio: false }
        }));
      }
    } catch (e) {
      console.error('Erreur lors du rendu des graphiques Chart.js :', e);
    }
  }

  /**
   * Filtre la liste des enseignants affichée dans le tableau récapitulatif
   * en fonction de la saisie utilisateur.
   * 
   * @param event Événement d'entrée contenant la valeur de recherche.
   */
  filterProfs(event: any) {
    const query = event.target.value.toLowerCase().trim();
    if (!query) {
      this.filteredProfs = [...this.allProfs];
    } else {
      this.filteredProfs = this.allProfs.filter(p => p.nom.toLowerCase().includes(query));
    }
  }
}
