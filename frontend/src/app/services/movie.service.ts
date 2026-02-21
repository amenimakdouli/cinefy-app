import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class MovieService {
  private apiUrl = 'http://127.0.0.1:5000';

  constructor(private http: HttpClient, private authService: AuthService) { }

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  /**
   * VOTRE MÉTHODE EXISTANTE POUR LES RECOMMANDATIONS (INCHANGÉE)
   */
  getRecommendations(title: string, mode: string = 'description'): Observable<any> {
    const token = this.authService.getToken();

    if (!token) {
      console.error("MovieService Error: No token found. User is not logged in.");
      return of({ error: 'Not authorized' });
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this.http.get(`${this.apiUrl}/api/recommendations?movie=${title}&mode=${mode}`, { headers: headers });
  }

  /**
   * --- MÉTHODE AJOUTÉE POUR LA NOUVELLE INTERFACE ---
   * Récupère la liste des films populaires depuis le backend.
   */
  getPopularMovies(): Observable<any> {
    // Cette requête est publique, donc pas besoin d'en-tête d'authentification.
    return this.http.get(`${this.apiUrl}/api/movies/popular`);
  }

  getMoviesByCategories(): Observable<any> {
    return this.http.get(`${this.apiUrl}/api/movies/categories`);
  }

  searchMovie(title: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/api/movies/search?title=${title}`);
  }

  getMovie(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/api/movies/${id}`);
  }

  // --- CRUD MOVIES ---

  getMovies(page: number = 1, perPage: number = 20): Observable<any> {
    return this.http.get(`${this.apiUrl}/api/movies?page=${page}&per_page=${perPage}`);
  }

  addMovie(movie: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/api/movies`, movie, { headers: this.getAuthHeaders() });
  }

  updateMovie(id: number, movie: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/api/movies/${id}`, movie, { headers: this.getAuthHeaders() });
  }

  deleteMovie(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/api/movies/${id}`, { headers: this.getAuthHeaders() });
  }

  uploadImage(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.apiUrl}/api/upload`, formData);
  }
}