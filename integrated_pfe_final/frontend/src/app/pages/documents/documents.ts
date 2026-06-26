import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentsService, Student } from '../../services/students';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <h2 class="card-title">📄 Génération des Documents & PVs</h2>
          <p class="text-muted">Générez et téléchargez les procès-verbaux de soutenance et les listes d'affectation.</p>
          
          <div class="row mt-4">
            <!-- Card Affectations -->
            <div class="col-md-6 mb-3">
              <div class="card border-success h-100 shadow-sm">
                <div class="card-body text-center">
                  <h3 class="card-title">Affectation Encadrants</h3>
                  <p class="text-muted">Liste complète des étudiants et leurs encadrants respectifs.</p>
                  <div class="d-grid gap-2">
                    <button class="btn btn-success" (click)="downloadAffectations()">
                      📥 Télécharger PDF
                    </button>
                    <button class="btn btn-outline-success" disabled>
                      📥 Télécharger Word (Bientôt)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Card Planning -->
            <div class="col-md-6 mb-3">
              <div class="card border-primary h-100 shadow-sm">
                <div class="card-body text-center">
                  <h3 class="card-title">Planning Soutenances</h3>
                  <p class="text-muted">Planning global de toutes les soutenances planifiées.</p>
                  <div class="d-grid gap-2">
                    <button class="btn btn-primary" (click)="downloadFullPlanning()">
                      📥 Télécharger PDF
                    </button>
                    <button class="btn btn-outline-primary" disabled>
                      📥 Télécharger Word (Bientôt)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card shadow-sm">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h4 class="mb-0">Procès-verbaux (PVs) par étudiant</h4>
            <input type="text" class="form-control w-25" placeholder="Rechercher étudiant..." [(ngModel)]="searchQuery">
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle">
              <thead class="table-light">
                <tr>
                  <th>CNE</th>
                  <th>Nom Complet</th>
                  <th>Filière</th>
                  <th>Soutenance</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let s of filteredStudents">
                  <td>{{ s.cne }}</td>
                  <td><strong>{{ s.nom }} {{ s.prenom }}</strong></td>
                  <td>{{ s.groupe?.filiere || s.filiere_nom }}</td>
                  <td>
                    <span *ngIf="s.projet?.soutenance" class="badge bg-success">Planifiée</span>
                    <span *ngIf="!s.projet?.soutenance" class="badge bg-warning">Non planifiée</span>
                  </td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary" (click)="downloadPV(s.id)" [disabled]="!s.projet?.soutenance">
                      📄 PV PDF
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container { max-width: 1000px; }
  `]
})
export class DocumentsComponent implements OnInit {
  private studentsService = inject(StudentsService);
  
  students: Student[] = [];
  searchQuery = '';

  ngOnInit() {
    this.studentsService.getStudents().subscribe(data => this.students = data);
  }

  get filteredStudents() {
    return this.students.filter(s => 
      (s.nom + ' ' + s.prenom).toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      s.cne.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }

  private downloadFile(apiPath: string, filename: string) {
    const token = localStorage.getItem('token');
    fetch(`http://127.0.0.1:8000/api${apiPath}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
    })
    .then(res => {
      if (!res.ok) throw new Error('Erreur serveur ' + res.status);
      return res.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    })
    .catch(err => alert('Erreur téléchargement : ' + err.message));
  }

  downloadFullPlanning() {
    this.downloadFile('/pdf/planning', 'planning_soutenances.pdf');
  }

  downloadAffectations() {
    this.downloadFile('/pdf/affectations', 'affectations_encadrants.pdf');
  }

  downloadPV(studentId: number) {
    this.downloadFile(`/pdf/pv/${studentId}`, `PV_etudiant_${studentId}.pdf`);
  }
}