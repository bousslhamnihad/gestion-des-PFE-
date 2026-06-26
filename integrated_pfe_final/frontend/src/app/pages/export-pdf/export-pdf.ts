import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentsService, Student } from '../../services/students';

interface ProfessorGroup {
  name: string;
  students: Student[];
  isOpen: boolean;
}

@Component({
  selector: 'app-export-pdf',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="card shadow-sm mb-4 border-0 bg-light">
        <div class="card-body p-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 class="card-title fw-bold mb-1">Espace Exportation</h2>
              <p class="text-muted">Générez les documents officiels pour les soutenances.</p>
            </div>
            <!-- Bouton supprimé d'ici pour éviter les doublons -->
          </div>
          
          <div class="row g-4">
            <div class="col-md-4">
              <div class="card border-0 h-100 shadow-sm text-center p-3 border-start border-4 border-primary">
                <div class="card-body">
                  <h5 class="card-title text-primary fw-bold">Planning Global</h5>
                  <p class="text-muted small">Calendrier complet des soutenances.</p>
                  <div class="d-grid gap-2 mt-2">
                    <button class="btn btn-primary" (click)="downloadPlanning('pdf')">PDF</button>
                    <button class="btn btn-outline-primary" (click)="downloadPlanning('word')">Word</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-md-4">
              <div class="card border-0 h-100 shadow-sm text-center p-3 border-start border-4 border-primary">
                <div class="card-body">
                  <h5 class="card-title text-primary fw-bold">Affectations</h5>
                  <p class="text-muted small">Liste des étudiants par encadrant.</p>
                  <div class="d-grid gap-2 mt-2">
                    <button class="btn btn-success" (click)="downloadAffectations('pdf')">PDF</button>
                    <button class="btn btn-outline-success" (click)="downloadAffectations('word')">Word</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-md-4">
              <div class="card border-0 h-100 shadow-sm text-center p-3 border-start border-4 border-primary">
                <div class="card-body">
                  <h5 class="card-title text-primary fw-bold">Convocations</h5>
                  <p class="text-muted small">Envoyer les emails à tous les étudiants.</p>
                  <div class="d-grid gap-2 mt-2">
                    <button class="btn btn-warning py-2 fw-bold" (click)="sendAllEmails()" [disabled]="sending">
                      <span *ngIf="!sending">Envoyer tout</span>
                      <span *ngIf="sending" class="spinner-border spinner-border-sm"></span>
                    </button>
                    <button class="btn btn-outline-dark btn-sm fw-bold" (click)="testMyEmail()" [disabled]="sending">
                      Tester l'envoi (Mon email)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card shadow-sm border-0">
        <div class="card-body p-4">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <div class="d-flex align-items-center gap-3">
              <h4 class="mb-0 fw-bold">PV de Soutenance (par Encadrant)</h4>
              <button class="btn btn-success shadow-sm d-flex align-items-center gap-2" 
                      (click)="downloadAllPVsZip()" 
                      [disabled]="downloadingZip">
                <span *ngIf="!downloadingZip">
                  <i class="bi bi-file-zip-fill me-1"></i> Télécharger tous les PVs (ZIP)
                </span>
                <span *ngIf="downloadingZip">
                  <span class="spinner-border spinner-border-sm me-1"></span> Préparation...
                </span>
              </button>
            </div>
            <div class="input-group w-50 shadow-sm">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-search"></i></span>
              <input type="text" class="form-control border-start-0" placeholder="Rechercher un prof ou un étudiant..." [(ngModel)]="searchQuery" (input)="updateFilteredGroups()">
            </div>
          </div>

          <div class="accordion" id="profAccordion">
            <div class="accordion-item mb-2 border-0 shadow-sm" *ngFor="let group of filteredGroups; let i = index">
              <h2 class="accordion-header">
                <button class="accordion-button bg-white fw-bold d-flex align-items-center" 
                        [class.collapsed]="!group.isOpen"
                        type="button" 
                        (click)="group.isOpen = !group.isOpen">
                  <span class="badge bg-primary-subtle text-primary rounded-pill me-3">{{ group.students.length }}</span>
                  <i class="bi bi-person-workspace me-2 text-secondary"></i>
                  Pr. {{ group.name }}
                </button>
              </h2>
              <div class="accordion-collapse collapse" [class.show]="group.isOpen">
                <div class="accordion-body p-0">
                  <table class="table table-hover mb-0 align-middle">
                    <thead class="table-light">
                      <tr>
                        <th class="ps-4">Étudiant (Fichier PV)</th>
                        <th>CNE</th>
                        <th>Filière</th>
                        <th class="text-end pe-4">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr *ngFor="let s of group.students">
                        <td class="ps-4">
                          <i class="bi bi-file-earmark-word text-primary me-2"></i>
                          <strong>{{ s.nom }} {{ s.prenom }}</strong>
                        </td>
                        <td>{{ s.cne }}</td>
                        <td>
                          <span class="badge" [ngClass]="getFiliereClass(s.filiere_nom || s.groupe?.filiere || '')">
                            {{ s.filiere_nom || s.groupe?.filiere }}
                          </span>
                        </td>
                        <td class="text-end pe-4">
                          <button class="btn btn-sm btn-primary px-3 shadow-sm" 
                                  (click)="downloadPV(s.id, s.nom + '_' + s.prenom, 'word')" 
                                  [disabled]="!s.projet?.soutenance">
                            Télécharger PV
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .accordion-button:not(.collapsed) { color: var(--bleu-fonce); background-color: #f8f9fa; }
    .accordion-item { border-radius: 10px !important; overflow: hidden; }
  `]
})
export class ExportPdfComponent implements OnInit {
  private studentsService = inject(StudentsService);
  private cdr = inject(ChangeDetectorRef);
  
  profGroups: ProfessorGroup[] = [];
  filteredGroups: ProfessorGroup[] = [];
  searchQuery = '';
  sending = false;
  downloadingZip = false;

  ngOnInit() {
    this.loadStudents();
  }

  loadStudents() {
    this.studentsService.getStudents().subscribe(data => {
      const groupsMap = new Map<string, Student[]>();
      data.forEach(student => {
        const profName = student.projet?.encadrant 
          ? `${student.projet.encadrant.nom} ${student.projet.encadrant.prenom}` 
          : 'Non affecté';
        if (!groupsMap.has(profName)) groupsMap.set(profName, []);
        groupsMap.get(profName)!.push(student);
      });
      this.profGroups = Array.from(groupsMap.entries()).map(([name, students]) => ({
        name, students, isOpen: false
      })).sort((a, b) => a.name.localeCompare(b.name));
      this.updateFilteredGroups();
      this.cdr.detectChanges();
    });
  }

  updateFilteredGroups() {
    if (!this.searchQuery) { this.filteredGroups = this.profGroups; return; }
    const query = this.searchQuery.toLowerCase();
    this.filteredGroups = this.profGroups.map(group => {
      if (group.name.toLowerCase().includes(query)) return group;
      const filteredStudents = group.students.filter(s => (s.nom + ' ' + s.prenom).toLowerCase().includes(query));
      if (filteredStudents.length > 0) return { ...group, students: filteredStudents, isOpen: true };
      return null;
    }).filter(g => g !== null) as ProfessorGroup[];
  }

  getFiliereClass(filiere: string) {
    const f = filiere.toUpperCase();
    if ((f.includes('GI') || f.includes('INFO') || f.includes('GENIE')) && !f.includes('DIGITALE')) {
      return 'bg-primary-subtle text-primary border border-primary-subtle';
    }
    if (f.includes('ID') || f.includes('DATA') || f.includes('DONN')) {
      return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
    }
    if (f.includes('TDIA') || f.includes('TRANSFO') || f.includes('DIGITALE')) {
      return 'bg-info-subtle text-info-emphasis border border-info-subtle';
    }
    return 'bg-secondary-subtle text-secondary border border-secondary-subtle';
  }

  private downloadAuthenticatedFile(apiUrl: string, filename: string) {
    const token = localStorage.getItem('token');
    fetch(`http://127.0.0.1:8000/api${apiUrl}`, {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  downloadAllPVsZip() {
    this.downloadingZip = true;
    const token = localStorage.getItem('token');
    fetch('http://127.0.0.1:8000/api/zip/pvs', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => {
      if (!res.ok) throw new Error('Erreur serveur');
      return res.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'PVs_par_Encadrant.zip';
      a.click();
      window.URL.revokeObjectURL(url);
      this.downloadingZip = false;
      this.cdr.detectChanges();
    })
    .catch(() => {
      alert('Erreur lors du téléchargement du ZIP');
      this.downloadingZip = false;
      this.cdr.detectChanges();
    });
  }

  downloadPlanning(format: string) {
    const ext = format === 'pdf' ? 'pdf' : 'docx';
    const type = format === 'pdf' ? 'pdf' : 'word';
    this.downloadAuthenticatedFile(`/${type}/planning`, `planning_soutenances.${ext}`);
  }

  downloadAffectations(format: string) {
    const ext = format === 'pdf' ? 'pdf' : 'docx';
    const type = format === 'pdf' ? 'pdf' : 'word';
    this.downloadAuthenticatedFile(`/${type}/affectations`, `affectations_encadrants.${ext}`);
  }

  downloadPV(studentId: number, studentName: string, format: string) {
    const ext = format === 'pdf' ? 'pdf' : 'docx';
    const type = format === 'pdf' ? 'pdf' : 'word';
    this.downloadAuthenticatedFile(`/${type}/pv/${studentId}`, `PV_${studentName}.${ext}`);
  }

  sendAllEmails() {
    if (!confirm("Envoyer les convocations par email ?")) return;
    this.sending = true;
    const token = localStorage.getItem('token');
    fetch('http://127.0.0.1:8000/api/notifications/send-all', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
    })
    .then(res => res.json())
    .then(data => { alert(data.message); this.sending = false; })
    .catch(() => { alert('Erreur'); this.sending = false; });
  }

  testMyEmail() {
    this.sending = true;
    const token = localStorage.getItem('token');
    fetch('http://127.0.0.1:8000/api/notifications/test-mail', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
    })
    .then(res => res.json())
    .then(data => { alert(data.message); this.sending = false; })
    .catch(() => { alert('Erreur lors du test'); this.sending = false; });
  }
}
