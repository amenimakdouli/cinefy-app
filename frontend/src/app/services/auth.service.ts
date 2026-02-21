import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // L'URL de base de votre API Flask.
  // La définir ici permet de la changer facilement à un seul endroit si nécessaire.
  private apiUrl = 'http://127.0.0.1:5000';

  constructor(private http: HttpClient) { }

  /**
   * Envoie une requête pour inscrire un nouvel utilisateur.
   * @param credentials - Un objet contenant 'firstName', 'lastName', 'email' et 'password'.
   * @returns Un Observable qui émet la réponse du serveur.
   */
  register(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/register`, credentials);
  }

  /**
   * Envoie une requête pour connecter un utilisateur.
   * Si la connexion réussit, le token JWT est sauvegardé dans le localStorage.
   * @param credentials - Un objet contenant 'email' et 'password'.
   * @returns Un Observable qui émet la réponse du serveur (contenant le token).
   */
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/login`, credentials).pipe(
      tap((response: any) => {
        // 'tap' permet d'exécuter une action avec la réponse sans la modifier.
        if (response && response.access_token) {
          localStorage.setItem('access_token', response.access_token);
        }
        if (response && response.user) {
          localStorage.setItem('user_profile', JSON.stringify(response.user));
        }
      })
    );
  }

  /**
   * Déconnecte l'utilisateur en supprimant le token du localStorage.
   */
  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_profile');
  }

  /**
   * Récupère le token JWT sauvegardé.
   * @returns Le token sous forme de chaîne, ou null s'il n'existe pas.
   */
  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  /**
   * Vérifie si un utilisateur est actuellement considéré comme connecté (s'il a un token).
   * @returns 'true' si un token existe, sinon 'false'.
   */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): any {
    const userStr = localStorage.getItem('user_profile');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user && (user.isAdmin === true || user.is_admin === true);
  }

  isPremium(): boolean {
    const user = this.getCurrentUser();
    return user && (user.isPremium === true || user.is_premium === true);
  }

  getProfile(): Observable<any> {
    const token = this.getToken();
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get(`${this.apiUrl}/api/profile`, { headers });
  }

  updateProfile(data: any): Observable<any> {
    const token = this.getToken();
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.put(`${this.apiUrl}/api/profile`, data, { headers }).pipe(
      tap((updatedUser: any) => {
        localStorage.setItem('user_profile', JSON.stringify(updatedUser));
      })
    );
  }

  updateUser(id: number, data: any): Observable<any> {
    const token = this.getToken();
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.put(`${this.apiUrl}/api/admin/users/${id}`, data, { headers });
  }

  upgradeToPremium(): Observable<any> {
    const token = this.getToken();
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.post(`${this.apiUrl}/api/subscribe`, {}, { headers }).pipe(
      tap((response: any) => {
        if (response && response.user) {
          localStorage.setItem('user_profile', JSON.stringify(response.user));
        }
      })
    );
  }
}