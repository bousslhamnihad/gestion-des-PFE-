import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://127.0.0.1:8000/api';

  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  constructor(private http: HttpClient, private router: Router) {}

  // 🔐 Login
  login(email: string, password: string): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/login`,
      { email, password },
      { headers: this.headers }
    ).pipe(
      tap((response: any) => {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      })
    );
  }

  // 🚪 Logout
  logout(): void {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.getToken()}`,
      'Accept': 'application/json'
    });
    this.http.post(`${this.apiUrl}/logout`, {}, { headers }).subscribe();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  // 🔑 Récupérer le token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // ✅ Vérifier si connecté
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // 👤 Récupérer l'utilisateur
  getUser(): any {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
}