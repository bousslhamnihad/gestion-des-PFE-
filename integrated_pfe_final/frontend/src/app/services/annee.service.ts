import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface AnneeUniversitaire {
  id: number;
  libelle: string;
  is_active: boolean;
  etudiants_count?: number;
  encadrants_count?: number;
  soutenances_count?: number;
}

@Injectable({ providedIn: 'root' })
export class AnneeService {
  private http = inject(HttpClient);
  private apiUrl = 'http://127.0.0.1:8000/api/annees';

  // BehaviorSubject : notifie tous les composants abonnés quand l'année change
  private anneeActive$ = new BehaviorSubject<AnneeUniversitaire | null>(null);
  anneeActive = this.anneeActive$.asObservable();

  getAnnees(): Observable<AnneeUniversitaire[]> {
    return this.http.get<AnneeUniversitaire[]>(this.apiUrl).pipe(
      tap(annees => {
        const active = annees.find(a => a.is_active) || null;
        this.anneeActive$.next(active);
      })
    );
  }

  createAnnee(libelle: string): Observable<any> {
    return this.http.post(this.apiUrl, { libelle });
  }

  activerAnnee(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/activer`, {});
  }

  getStats(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}/stats`);
  }

  getAnneeActiveValue(): AnneeUniversitaire | null {
    return this.anneeActive$.getValue();
  }
}
