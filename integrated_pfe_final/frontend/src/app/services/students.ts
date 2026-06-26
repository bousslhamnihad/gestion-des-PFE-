import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Groupe {
  id: number;
  filiere: string;
  nom: string;
}

export interface Student {
  id: number;
  cne: string;
  nom: string;
  prenom: string;
  email_personnel: string;
  email_academique: string;
  groupe_id: number;
  filiere_nom?: string;
  groupe?: Groupe;
  projet?: {
    encadrant?: { id: number; nom: string; prenom: string };
    soutenance?: {
      salle?: { nom: string };
      creneau?: { date: string; heure_debut: string };
    };
  };
}

export interface UpdateStudentPayload {
  cne: string;
  nom: string;
  prenom: string;
  email_personnel: string;
  email_academique: string;
}

@Injectable({
  providedIn: 'root',
})
export class StudentsService {
  private http = inject(HttpClient);
  private apiUrl = 'http://127.0.0.1:8000/api/students';

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(this.apiUrl);
  }

  updateStudent(id: number, payload: UpdateStudentPayload): Observable<Student> {
    return this.http.put<Student>(`${this.apiUrl}/${id}`, payload);
  }

  deleteStudent(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  importStudentsExcel(file: File): Observable<{ message: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ message: string }>(`${this.apiUrl}/import`, formData);
  }

  /**
   * Envoie le fichier Excel unique multi-onglets (centralisé) vers le serveur de backend.
   * Cette requête utilise le format standard 'multipart/form-data' pour envoyer le fichier physique.
   *
   * @param file Fichier Excel (.xlsx, .xls) sélectionné par l'utilisateur
   * @returns Un Observable contenant le statut de succès, le message de retour, et les données générées
   */
  importCentralizedExcel(file: File): Observable<{ success: boolean; message: string; data?: any }> {
    // 1. Instanciation de l'objet natif FormData pour encapsuler le fichier binaire
    const formData = new FormData();
    
    // 2. Ajout du fichier avec la clé 'file' attendue par la requête de validation Laravel
    formData.append('file', file);
    
    // 3. Envoi de la requête POST asynchrone avec HttpClient vers l'API et retour de l'Observable
    return this.http.post<{ success: boolean; message: string; data?: any }>(
      `${this.apiUrl}/import-centralized`, 
      formData
    );
  }

  /**
   * Envoie le fichier Excel unique multi-onglets (centralisé) vers le serveur de backend pour import uniquement.
   */
  importCentralizedOnly(file: File): Observable<{ success: boolean; message: string; config?: any }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ success: boolean; message: string; config?: any }>(
      `${this.apiUrl}/import-only`, 
      formData
    );
  }

  affecterEncadrant(studentId: number, encadrantId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${studentId}/affecter`, { encadrant_id: encadrantId });
  }

  autoAffecter(): Observable<any> {
    return this.http.post(`${this.apiUrl}/auto-affecter`, {});
  }
}
