import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PlanningService {

  // Retour à localhost pour correspondre à l'origine du frontend (localhost:4200)
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/dashboard/stats`);
  }

  genererPlanning(dates?: string[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/generer-planning`, { dates });
  }

  getConflicts(): Observable<any> {
    return this.http.get(`${this.apiUrl}/planning/conflicts`);
  }

  getPlanning(): Observable<any> {
    return this.http.get(`${this.apiUrl}/planning`);
  }

  getConvocations(): Observable<any> {
    return this.http.get(`${this.apiUrl}/convocations`);
  }

  getAudit(): Observable<any> {
    return this.http.get(`${this.apiUrl}/planning/audit`);
  }
}