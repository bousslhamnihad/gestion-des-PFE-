import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EncadrantsService, Encadrant } from '../../services/encadrants';

@Component({
  selector: 'app-encadrants',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './encadrants.html',
  styleUrl: './encadrants.scss',
})
export class Encadrants implements OnInit {
  private encadrantsService = inject(EncadrantsService);

  encadrants: Encadrant[] = [];
  loading = false;
  error = '';

  importSuccess = '';
  importError = '';
  actionSuccess = '';
  actionError = '';

  ngOnInit(): void {
    this.loadEncadrants();
  }

  loadEncadrants(): void {
    this.loading = true;
    this.error = '';

    this.encadrantsService.getEncadrants().subscribe({
      next: (data) => {
        this.encadrants = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Erreur de chargement des encadrants';
        this.loading = false;
      },
    });
  }

  autoImport(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    this.importSuccess = '';
    this.importError = '';

    if (!file) return;

    this.encadrantsService.importEncadrantsExcel(file).subscribe({
      next: () => {
        this.importSuccess = 'Import encadrants terminé avec succès.';
        this.loadEncadrants();
        input.value = '';
      },
      error: (err: any) => {
        this.importError = err.error?.message || "Erreur lors de l'import Excel.";
        input.value = '';
      }
    });
  }

  deleteEncadrant(encadrant: Encadrant): void {
    const confirmed = window.confirm(`Supprimer l'encadrant ${encadrant.nom} ${encadrant.prenom} ?`);
    if (!confirmed) return;

    this.actionSuccess = '';
    this.actionError = '';
    this.importSuccess = '';
    this.importError = '';

    this.encadrantsService.deleteEncadrant(encadrant.id).subscribe({
      next: () => {
        this.actionSuccess = 'Encadrant supprime avec succes.';
        this.loadEncadrants();
      },
      error: () => {
        this.actionError = "Erreur lors de la suppression de l'encadrant.";
      }
    });
  }
}
