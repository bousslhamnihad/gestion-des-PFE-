import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SalleService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  getSalles(): Observable<any> {
    return this.http.get(`${this.apiUrl}/salles`);
  }

  importExcel(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/salles/import`, formData);
  }
}
