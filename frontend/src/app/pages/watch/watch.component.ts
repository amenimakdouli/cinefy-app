import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { AuthService } from '../../services/auth.service';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
    selector: 'app-watch',
    standalone: true,
    imports: [CommonModule, HeaderComponent],
    template: `
    <app-header></app-header>
    
    <div class="watch-container" style="background: #000; min-height: 100vh; color: white; padding-top: 80px;">
      <div class="container py-8">
        
        <!-- Back Button -->
        <button (click)="goBack()" class="mb-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors" style="background: none; border: none; cursor: pointer; font-size: 1.1rem;">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 24px; height: 24px;">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back to Browse
        </button>

        <div *ngIf="loading" class="text-center py-20">
          <div class="spinner"></div>
          <p class="mt-4 text-xl">Loading your movie...</p>
        </div>

        <div *ngIf="!loading && movie">
          <!-- Video Player Section -->
          <div class="video-player-wrapper" style="position: relative; width: 100%; aspect-ratio: 16 / 9; background: #050505; border-radius: 12px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.8); border: 1px solid rgba(255,255,255,0.05);">
            <!-- Simulated Video (or actual iframe if trailer available) -->
            <div style="width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; align-items: center; background: radial-gradient(circle at center, #1a1a2e 0%, #000 100%);">
              <div class="play-icon-large" style="font-size: 5rem; color: var(--secondary-accent); filter: drop-shadow(0 0 20px rgba(0,242,255,1));">▶️</div>
              <p class="mt-4 text-xl font-bold" style="letter-spacing: 2px;">STREAMING IN 4K QUALITY</p>
              
              <!-- Player Controls Mockup -->
              <div class="player-controls" style="position: absolute; bottom: 0; left: 0; right: 0; padding: 20px; background: linear-gradient(to top, rgba(0,0,0,0.9), transparent); display: flex; align-items: center; gap: 20px;">
                <span style="font-size: 1.5rem;">⏯️</span>
                <div style="flex: 1; height: 4px; background: rgba(255,255,255,0.2); border-radius: 2px; position: relative;">
                  <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 35%; background: var(--secondary-accent); border-radius: 2px; box-shadow: 0 0 10px var(--secondary-accent);"></div>
                </div>
                <span style="font-size: 0.9rem; color: #ccc;">24:12 / 2:14:05</span>
                <span style="font-size: 1.2rem;">🔊</span>
                <span style="font-size: 1.2rem;">⚙️</span>
                <span style="font-size: 1.2rem;">🔲</span>
              </div>
            </div>
          </div>

          <!-- Movie Info -->
          <div class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div class="md:col-span-2">
              <div class="flex items-center gap-4 mb-4">
                <h1 class="text-4xl font-bold">{{ movie.title }}</h1>
                <span *ngIf="movie.isPremium" class="badge-premium" style="position: static; transform: none;">PREMIUM</span>
              </div>
              
              <div class="flex gap-6 text-gray-400 mb-6 font-medium">
                <span style="color: var(--secondary-accent);">⭐ {{ movie.popularity | number:'1.0-1' }} Popularity</span>
                <span>{{ movie.release_date | date:'yyyy' }}</span>
                <span style="border: 1px solid #444; padding: 0 8px; border-radius: 4px; font-size: 0.8rem;">4K</span>
                <span style="border: 1px solid #444; padding: 0 8px; border-radius: 4px; font-size: 0.8rem;">5.1 AUDIO</span>
              </div>

              <p class="text-lg leading-relaxed text-gray-300">
                {{ movie.overview }}
              </p>
            </div>

            <div class="bg-surface p-6 rounded-xl" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05);">
              <h3 class="text-xl font-bold mb-4">You're Watching</h3>
              <div class="flex gap-4">
                <img [src]="getFullImagePath(movie.poster_path)" style="width: 80px; border-radius: 8px;" alt="">
                <div>
                  <p class="font-bold">{{ movie.title }}</p>
                  <p class="text-sm text-gray-400">Movie Experience</p>
                  <p class="text-sm mt-2" style="color: var(--secondary-accent);">Premium Member</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="!loading && !movie" class="text-center py-20">
          <h2 class="text-2xl font-bold">Oops! Movie not found.</h2>
          <button (click)="goBack()" class="btn-primary mt-6">Back to Home</button>
        </div>

      </div>
    </div>
  `,
    styles: [`
    .spinner {
      border: 4px solid rgba(255, 255, 255, 0.1);
      width: 50px;
      height: 50px;
      border-radius: 50%;
      border-left-color: var(--secondary-accent);
      animation: spin 1s linear infinite;
      margin: 0 auto;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(3600deg); }
    }
    .play-icon-large {
        cursor: pointer;
        transition: transform 0.3s ease;
    }
    .play-icon-large:hover {
        transform: scale(1.1);
    }
  `]
})
export class WatchComponent implements OnInit {
    movie: any = null;
    loading = true;

    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private movieService = inject(MovieService);
    private authService = inject(AuthService);

    ngOnInit() {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadMovie(+id);
        } else {
            this.loading = false;
        }
    }

    loadMovie(id: number) {
        this.loading = true;
        this.movieService.getMovies(1, 1000).subscribe({
            next: (data) => {
                this.movie = data.movies.find((m: any) => m.id === id);

                // Final Security Check
                if (this.movie && this.movie.isPremium && !this.authService.isAdmin() && !this.authService.isPremium()) {
                    alert("Unauthorized access to Premium content.");
                    this.router.navigate(['/subscription']);
                    return;
                }

                this.loading = false;
            },
            error: (err) => {
                console.error("Failed to load movie", err);
                this.loading = false;
            }
        });
    }

    getFullImagePath(posterPath: string | null): string {
        if (posterPath) {
            if (posterPath.startsWith('http')) return posterPath;
            const path = posterPath.startsWith('/') ? posterPath : `/${posterPath}`;
            return `https://image.tmdb.org/t/p/w500${path}`;
        }
        return 'https://via.placeholder.com/500x750.png?text=No+Poster';
    }

    goBack() {
        this.router.navigate(['/home']);
    }
}
