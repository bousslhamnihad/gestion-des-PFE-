import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { PlanningService } from '../../services/planning.service';

@Component({
  selector: 'app-convocations',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatCardModule,
    MatInputModule, MatFormFieldModule, FormsModule, MatChipsModule
  ],
  templateUrl: './convocations.html',
  styleUrl: './convocations.css'
})
export class ConvocationsComponent implements OnInit {

  soutenances: any[] = [];
  filtered: any[] = [];
  search = '';
  columns = ['etudiant', 'date', 'heure', 'salle', 'encadrant', 'jury'];

  constructor(private planningService: PlanningService) {}

  ngOnInit() {
    this.planningService.getConvocations().subscribe({
      next: (res: any) => {
        this.soutenances = res.data;
        this.filtered = res.data;
      }
    });
  }

  filtrer() {
    const q = this.search.toLowerCase();
    this.filtered = this.soutenances.filter((s: any) =>
      s.etudiant?.nom?.toLowerCase().includes(q) ||
      s.etudiant?.prenom?.toLowerCase().includes(q)
    );
  }

  getJury(s: any): string {
    return s.jury?.map((j: any) => `${j.nom} (${j.pivot?.role})`).join(' | ') ?? '-';
  }
}