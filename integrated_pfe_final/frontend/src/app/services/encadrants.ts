import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Encadrant {
  id: number;
  nom: string;
  prenom: string;
  discipline: string;
}

@Injectable({
  providedIn: 'root'
})
export class EncadrantsService {
  private http = inject(HttpClient);
  private apiUrl = 'http://127.0.0.1:8000/api/encadrants';

  getEncadrants(): Observable<Encadrant[]> {
    return this.http.get<Encadrant[]>(this.apiUrl);
  }

  updateEncadrant(id: number, payload: { nom: string; prenom: string; discipline: string }): Observable<Encadrant> {
    return this.http.put<Encadrant>(`${this.apiUrl}/${id}`, payload);
  }

  deleteEncadrant(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  importEncadrantsExcel(file: File): Observable<{ message: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ message: string }>(`${this.apiUrl}/import`, formData);
  }
}
