import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { MovieService } from '../../services/movie.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-movie-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './movie-card.component.html',
  styleUrls: ['./movie-card.component.css']
})
export class MovieCardComponent implements OnInit {
  @Input() movie: any;
  isAdmin: boolean = false;
  isUserPremium: boolean = false;

  constructor(
    private authService: AuthService,
    private movieService: MovieService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdmin();
    this.isUserPremium = this.authService.isPremium();
  }

  getFullImagePath(posterPath: string | null): string {
    if (posterPath) {
      if (posterPath.startsWith('http')) {
        return posterPath;
      }
      const path = posterPath.startsWith('/') ? posterPath : `/${posterPath}`;
      return `https://image.tmdb.org/t/p/w500${path}`;
    }
    return 'https://via.placeholder.com/500x750.png?text=No+Poster';
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/admin/movies/edit', this.movie.id]);
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    if (confirm('Are you sure you want to delete this movie?')) {
      this.movieService.deleteMovie(this.movie.id).subscribe(() => {
        window.location.reload(); // Simple reload to refresh list
      });
    }
  }

  onWatch(event: Event): void {
    if (event) event.stopPropagation();
    // Allow if admin, if movie is free, or if user is premium
    if (this.movie.isPremium && !this.isAdmin && !this.isUserPremium) {
      this.onSubscribe(event);
    } else {
      this.router.navigate(['/watch', this.movie.id]);
    }
  }

  onSubscribe(event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/subscription']);
  }
}