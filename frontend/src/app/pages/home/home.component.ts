// On importe OnInit pour pouvoir exécuter du code au démarrage du composant
import { Component, OnInit } from '@angular/core';
import { MovieService } from '../../services/movie.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MovieCardComponent } from '../../components/movie-card/movie-card.component';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, MovieCardComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
// On déclare que notre classe implémente l'interface OnInit
export class HomeComponent implements OnInit {
  // Vos variables existantes
  movieTitle: string = '';
  lastSearchedTitle: string = '';
  recommendations: any[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  searchedMovie: any = null;
  isAdmin: boolean = false;
  recommendationMode: string = 'description'; // 'description' or 'genre'

  // --- VARIABLES AJOUTÉES ---
  popularMovies: any[] = []; // Pour stocker les films populaires
  isLoadingPopular: boolean = false; // Pour gérer l'état de chargement initial

  // New Cinematic Props
  heroMovie: any = null;
  trendingMovies: any[] = [];
  isUserPremium: boolean = false;

  categories: any = {}; // { 'Action': [...], 'Comedy': [...] }
  categoryNames: string[] = [];

  constructor(
    private movieService: MovieService,
    private authService: AuthService,
    private router: Router
  ) { }

  getFullImagePath(posterPath: string | null): string {
    if (!posterPath) return 'https://via.placeholder.com/1200x800.png?text=Cinefy';
    if (posterPath.startsWith('http')) {
      // If it's a w500 URL from DB and we want original for hero, try to replace it
      return posterPath.replace('/w500/', '/original/');
    }
    const path = posterPath.startsWith('/') ? posterPath : `/${posterPath}`;
    return `https://image.tmdb.org/t/p/original${path}`;
  }

  // --- MÉTHODE SPÉCIALE AJOUTÉE ---
  // ngOnInit est une méthode "magique" d'Angular qui s'exécute automatiquement
  // une seule fois, juste après la création du composant.
  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.isUserPremium = this.authService.isPremium();
      this.isAdmin = this.authService.isAdmin();
      this.fetchPopularMovies();
      this.fetchCategories();
    }
  }

  fetchCategories() {
    this.movieService.getMoviesByCategories().subscribe({
      next: (data: any) => {
        this.categories = data;
        this.categoryNames = Object.keys(data);
      },
      error: (err: any) => console.error("Failed to fetch categories", err)
    });
  }

  // --- NOUVELLE MÉTHODE AJOUTÉE ---
  fetchPopularMovies() {
    this.isLoadingPopular = true;
    this.movieService.getPopularMovies().subscribe({
      next: (movies: any[]) => {
        this.popularMovies = movies;
        if (movies.length > 0) {
          this.heroMovie = movies[0]; // Top 1 is Hero
          this.trendingMovies = movies.slice(1); // Rest are Trending
        }
        this.isLoadingPopular = false;
      },
      error: (err) => {
        console.error('Failed to fetch popular movies', err);
        this.isLoadingPopular = false;
      }
    });
  }

  // Votre méthode existante pour la recherche (aucune modification nécessaire)
  fetchRecommendations(): void {
    if (!this.movieTitle.trim()) {
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    this.recommendations = [];
    this.searchedMovie = null;
    this.lastSearchedTitle = this.movieTitle;

    // Search for the specific movie first
    this.movieService.searchMovie(this.movieTitle).subscribe({
      next: (movie: any) => {
        this.searchedMovie = movie;

        // Then search for recommendations based on that movie's title and mode
        this.movieService.getRecommendations(movie.title, this.recommendationMode).subscribe({
          next: (data: any) => {
            this.recommendations = data;
            this.isLoading = false;
          },
          error: (err: any) => {
            // Recommendations might fail even if movie is found
            this.isLoading = false;
          }
        });
      },
      error: (err: any) => {
        this.errorMessage = 'Le film "' + this.movieTitle + '" n\'a pas été trouvé.';
        this.isLoading = false;
      }
    });
  }

  onHeroPlay() {
    if (this.heroMovie.isPremium && !this.isUserPremium) {
      this.router.navigate(['/subscription']);
    } else {
      this.router.navigate(['/watch', this.heroMovie.id]);
    }
  }

  clearSearch(): void {
    this.movieTitle = '';
    this.searchedMovie = null;
    this.recommendations = [];
    this.lastSearchedTitle = '';
    this.errorMessage = '';
  }

  onEditMovie(id: number): void {
    this.router.navigate(['/admin/movies/edit', id]);
  }

  onDeleteMovie(id: number): void {
    if (confirm('Are you sure you want to delete this movie?')) {
      this.movieService.deleteMovie(id).subscribe(() => {
        this.clearSearch();
        this.fetchPopularMovies(); // Refresh popular list
      });
    }
  }

  setRecommendationMode(mode: string): void {
    this.recommendationMode = mode;
    if (this.searchedMovie) {
      this.fetchRecommendations(); // Refresh with new mode
    }
  }

  // Votre méthode existante pour la déconnexion (aucune modification nécessaire)
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}