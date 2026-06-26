import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentsService, Student } from '../../services/students';
import { EncadrantsService } from '../../services/encadrants';

@Component({
  selector: 'app-students-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './students-page.html',
  styleUrl: './students-page.scss'
})
export class StudentsPage implements OnInit {
  private studentsService = inject(StudentsService);
  private encadrantsService = inject(EncadrantsService);

  students: Student[] = [];
  encadrants: any[] = [];
  loading = false;
  error = '';

  importSuccess = '';
  importError = '';
  actionSuccess = '';
  actionError = '';

  // State pour l'import manuel
  selectedFile: File | null = null;

  // Affectation state
  selectedStudent: Student | null = null;
  selectedEncadrantId: number | null = null;

  ngOnInit(): void {
    this.loadStudents();
    this.loadEncadrants();
  }

  loadStudents(): void {
    this.loading = true;
    this.studentsService.getStudents().subscribe({
      next: (data) => {
        this.students = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur de chargement des etudiants';
        this.loading = false;
      }
    });
  }

  loadEncadrants(): void {
    this.encadrantsService.getEncadrants().subscribe({
      next: (data) => this.encadrants = data,
      error: (err) => console.error('Erreur encadrants:', err)
    });
  }

  // Méthodes d'import
  onStudentFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
  }

  importStudentsExcel(): void {
    if (!this.selectedFile) {
      this.importError = "Veuillez sélectionner un fichier.";
      return;
    }

    this.importSuccess = '';
    this.importError = '';
    this.loading = true;

    this.studentsService.importStudentsExcel(this.selectedFile).subscribe({
      next: (res: any) => {
        this.importSuccess = res.message || 'Importation réussie.';
        this.loadStudents();
        this.selectedFile = null;
        this.loading = false;
      },
      error: (err) => {
        this.importError = 'Erreur lors de l\'importation : ' + (err.error?.message || 'Vérifiez le format du fichier.');
        this.loading = false;
      }
    });
  }

  openAffectationModal(student: Student) {
    this.selectedStudent = student;
    this.selectedEncadrantId = student.projet?.encadrant?.id || null;
  }

  affecterEncadrant() {
    if (!this.selectedStudent || !this.selectedEncadrantId) return;

    this.studentsService.affecterEncadrant(this.selectedStudent.id, this.selectedEncadrantId).subscribe({
      next: () => {
        this.actionSuccess = `Encadrant affecté avec succès à ${this.selectedStudent?.nom}.`;
        this.loadStudents();
        this.selectedStudent = null;
      },
      error: () => {
        this.actionError = "Erreur lors de l'affectation.";
      }
    });
  }

  autoAffecter() {
    if (!confirm("Voulez-vous affecter automatiquement des encadrants aux étudiants qui n'en ont pas ?")) return;
    
    this.loading = true;
    this.studentsService.autoAffecter().subscribe({
      next: (res) => {
        this.actionSuccess = res.message;
        this.loadStudents();
      },
      error: (err) => {
        this.actionError = "Erreur lors de la répartition automatique.";
        this.loading = false;
      }
    });
  }

  deleteStudent(student: Student): void {
    if (!window.confirm(`Supprimer l'etudiant ${student.nom} ${student.prenom} ?`)) return;
    this.studentsService.deleteStudent(student.id).subscribe({
      next: () => {
        this.actionSuccess = 'Etudiant supprime avec succes.';
        this.loadStudents();
      }
    });
  }

  downloadPV(studentId: number) {
    const token = localStorage.getItem('token');
    fetch(`http://127.0.0.1:8000/api/pdf/pv/${studentId}`, {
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
      a.download = `PV_etudiant_${studentId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    })
    .catch(err => alert('Erreur téléchargement PV : ' + err.message));
  }
}
