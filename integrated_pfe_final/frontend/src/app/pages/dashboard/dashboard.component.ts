import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { delay } from 'rxjs';
import { AnneeService, AnneeUniversitaire } from '../../services/annee.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <div class="vh-100 d-flex flex-column">
      <!-- Navbar Horizontale ENSAH Style -->
      <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow">
        <div class="container-fluid">
          <a class="navbar-brand fw-bold d-flex align-items-center" routerLink="/dashboard/stats">
            <span class="fs-4 me-2"></span>
            <div>
              <div class="lh-1">PFE ENSAH</div>
              <small class="fs-6 fw-light opacity-75">Gestion des Soutenances</small>
            </div>
          </a>
          
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span class="navbar-toggler-icon"></span>
          </button>
          
          <div class="collapse navbar-collapse" id="navbarNav">
            <!-- Affichage de l'année universitaire active -->
            <div class="me-3 ms-auto" *ngIf="anneeActive">
              <span class="badge bg-light text-dark px-3 py-2 fs-6 shadow-sm rounded-pill">
                📅 {{ anneeActive.libelle }}
              </span>
            </div>

            <ul class="navbar-nav mb-2 mb-lg-0">
              <li class="nav-item">
                <a class="nav-link px-3" routerLink="/dashboard/stats" routerLinkActive="active">Stats</a>
              </li>
              <li class="nav-item">
                <a class="nav-link px-3" routerLink="/dashboard/audit" routerLinkActive="active">Audit</a>
              </li>
              <li class="nav-item">
                <a class="nav-link px-3" routerLink="/dashboard/configuration" routerLinkActive="active">1. Importation</a>
              </li>
              <li class="nav-item">
                <a class="nav-link px-3" routerLink="/dashboard/export" routerLinkActive="active">2. Exportation</a>
              </li>


            </ul>
            
            <div class="ms-4 d-flex align-items-center">
              <div class="user-profile me-3 text-end d-none d-lg-block">
                <div class="text-white fw-bold">Admin ENSAH</div>
                <small class="text-white-50">Administrateur</small>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="flex-grow-1 bg-light p-4 overflow-auto">
        <div class="container-fluid">
          <router-outlet></router-outlet>
        </div>
      </main>

      <!-- Footer -->
      <footer class="bg-white border-top py-2 text-center text-muted small">
        © École Nationale des Sciences Appliquées d'Al Hoceima (ENSAH)
      </footer>
    </div>

    <!-- Modal Nouvelle Année -->
    <div class="modal d-block bg-dark bg-opacity-50" *ngIf="showNewYearModal" style="z-index:9999">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title fw-bold">🎓 Nouvelle Année Universitaire</h5>
            <button class="btn-close" (click)="showNewYearModal = false"></button>
          </div>
          <div class="modal-body">
            <p class="text-muted">
              L'année actuelle <strong>{{ anneeActive?.libelle }}</strong> sera désactivée au profit de la nouvelle année.
              Les données existantes seront conservées en base de données.
            </p>
            <label class="form-label fw-bold">Libellé de la nouvelle année</label>
            <input type="text" class="form-control" [(ngModel)]="newYearLibelle"
                   placeholder="ex: 2026/2027" maxlength="9">
            <small class="text-muted">Format requis : YYYY/YYYY (ex: 2026/2027)</small>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showNewYearModal = false">Annuler</button>
            <button class="btn btn-primary fw-bold" (click)="creerNouvelleAnnee()"
                    [disabled]="creatingYear || !newYearLibelle">
              <span *ngIf="!creatingYear">✅ Créer et Activer</span>
              <span *ngIf="creatingYear" class="spinner-border spinner-border-sm"></span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* Navbar en dégradé bleu foncé */
    .navbar {
      background: linear-gradient(135deg, #0a1f44 0%, #1a3a6b 100%) !important;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    }

    /* Lien actif (page en cours) */
    .active {
      background: rgba(255,255,255,0.2);
      border-radius: 8px;
      font-weight: bold;
    }

    /* Effet hover sur les liens de navigation */
    .nav-link {
      margin: 0 2px;
      transition: all 0.2s;
    }
    .nav-link:hover {
      background: rgba(255,255,255,0.15);
      border-radius: 8px;
    }

    /* Infos utilisateur à droite */
    .user-profile { line-height: 1.2; }
  `]
})
export class DashboardComponent implements OnInit {
  private router = inject(Router);
  private anneeService = inject(AnneeService);
  private cdr = inject(ChangeDetectorRef);

  annees: AnneeUniversitaire[] = [];
  anneeActive: AnneeUniversitaire | null = null;
  showNewYearModal = false;
  newYearLibelle = '';
  creatingYear = false;
  showDropdown = false;

  ngOnInit() {
    this.loadAnnees();
  }

  loadAnnees() {
    this.anneeService.getAnnees().pipe(delay(0)).subscribe(data => {
      this.annees = data;
      this.anneeActive = data.find(a => a.is_active) || null;
      this.cdr.detectChanges();
    });
  }

  changerAnnee(id: number) {
    this.anneeService.activerAnnee(id).subscribe(() => {
      window.location.reload();
    });
  }

  creerNouvelleAnnee() {
    // Validation du format YYYY/YYYY
    const regex = /^\d{4}\/\d{4}$/;
    if (!regex.test(this.newYearLibelle)) {
      alert('Format requis : YYYY/YYYY (ex: 2026/2027)');
      return;
    }

    this.creatingYear = true;
    this.anneeService.createAnnee(this.newYearLibelle).subscribe({
      next: () => {
        this.showNewYearModal = false;
        window.location.reload();
      },
      error: (err) => {
        alert(err.error?.message || 'Erreur lors de la création');
        this.creatingYear = false;
      }
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}