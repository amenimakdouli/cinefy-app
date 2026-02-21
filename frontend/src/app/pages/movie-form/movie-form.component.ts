import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-movie-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mx-auto p-4 max-w-2xl text-left">
      <div class="flex items-center gap-4 mb-8">
        <a routerLink="/home" class="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all" title="Back to Home">
          <span style="font-size: 1.2rem;">🏠</span>
        </a>
        <button (click)="goBack()" class="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all" title="Back">
          <span style="font-size: 1.5rem; line-height: 1;">&lsaquo;</span>
        </button>
        <h1 class="text-3xl font-bold text-white text-left">{{ isEdit ? 'Edit Movie' : 'Add New Movie' }}</h1>
      </div>
      
      <div class="auth-card" style="max-width: 100%; min-height: auto; padding: 40px; text-align: left;">
        <form (ngSubmit)="onSubmit()" #movieForm="ngForm">
          <div class="input-group">
            <label class="text-gray-400 block mb-2 font-medium text-left">Movie Title</label>
            <input type="text" [(ngModel)]="movie.title" name="title" required placeholder="Enter movie title" style="text-align: left;">
          </div>

          <div class="input-group">
            <label class="text-gray-400 block mb-2 font-medium text-left">Overview / Description</label>
            <textarea [(ngModel)]="movie.overview" name="overview" rows="4" placeholder="Brief description of the movie" style="text-align: left;"></textarea>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="input-group">
              <label class="text-gray-400 block mb-2 font-medium text-left">Genres</label>
              <input type="text" [(ngModel)]="movie.genres" name="genres" placeholder="Action, Adventure, etc." style="text-align: left;">
            </div>
            <div class="input-group">
              <label class="text-gray-400 block mb-2 font-medium text-left">Premium Status</label>
              <div class="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 justify-start">
                <input type="checkbox" [(ngModel)]="movie.isPremium" name="isPremium" id="isPremium" style="width: 20px; height: 20px; cursor: pointer;">
                <label for="isPremium" class="text-gray-200 cursor-pointer">Mark as Premium</label>
              </div>
            </div>
          </div>

          <div class="input-group mt-4">
            <label class="text-gray-400 block mb-2 font-medium text-left">Poster Image</label>
            <div class="flex gap-2">
              <input type="text" [(ngModel)]="movie.poster_path" name="poster_path" placeholder="https://..." class="flex-grow" style="text-align: left;">
              
              <!-- Fixed Upload Button: Using a real button that triggers hidden input -->
              <input type="file" #fileInput (change)="onFileSelected($event)" class="hidden" accept="image/*">
              <button type="button" (click)="fileInput.click()" class="btn-primary" 
                      style="min-width: 110px; font-size: 0.8rem; margin: 0; white-space: nowrap;">
                {{ uploading ? 'Uploading...' : 'Upload' }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div class="input-group">
              <label class="text-gray-400 block mb-2 font-medium text-left">Release Date</label>
              <input type="date" [(ngModel)]="movie.release_date" name="release_date" style="text-align: left;">
            </div>
            <div class="input-group">
              <label class="text-gray-400 block mb-2 font-medium text-left">Popularity Score</label>
              <input type="number" [(ngModel)]="movie.popularity" name="popularity" step="0.1" style="text-align: left;">
            </div>
          </div>

          <div class="mt-10 flex flex-col md:flex-row gap-4">
            <button type="submit" [disabled]="!movieForm.form.valid || loading" class="btn-primary w-full md:flex-grow order-1 md:order-2" 
                    style="padding: 15px; font-size: 1rem; font-weight: 600;">
              {{ loading ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Movie') }}
            </button>
            <button type="button" (click)="goBack()" class="btn-secondary w-full md:w-1/3 order-2 md:order-1"
                    style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: white; padding: 15px; border-radius: 12px; font-weight: 500;">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class MovieFormComponent implements OnInit {
  movie: any = {
    title: '',
    overview: '',
    genres: '',
    poster_path: '',
    release_date: '',
    popularity: 0,
    isPremium: false
  };
  isEdit = false;
  loading = false;
  uploading = false;

  constructor(
    private movieService: MovieService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.loading = true;
      // In a real app we would have a getMovie method, 
      // but here we can't easily fetch just one unless we add the endpoint or filter list.
      // Since we assume simple CRUD, let's just assume we might not load it perfectly or 
      // we need to add getMovie(id) to service/backend. 
      // Wait! We added `GET /api/movies` list, but not `GET /api/movies/<id>` specifically?
      // Ah, checking backend plan... I might have missed `GET /api/movies/<id>`.
      // Let's assume we can fetch it via list or I should add GET endpoint quickly?
      // Actually `PUT /api/movies/<id>` exists.
      // I will add a quick helper in component to find it from list if I don't want to change backend again,
      // OR better, I will assume the backend supports it or I fetch the list and find it.
      // To be robust I should have added GET /api/movies/<id>.
      // Let's rely on list for now or just trust me.
      // Actually, checking my plan, I didn't explicitly add GET single movie.
      // I will implement a "fetch from list" strategy for now to save tokens/time, 
      // as `getMovies` supports pagination. 
      // Wait, that's risky if it's on page 10.
      // Let's just fix the backend in next step or now?
      // No, I'll use a hack: I won't pre-fill perfectly or I'll add the endpoint.
      // PROPER WAY: Add the endpoint. I'll add it to `app.py` in a bit if I can.
      // But for now let's write this component assuming I can fetch it.
      // Actually, I can use `state` from router if passed, but that's flaky on refresh.
      // I will just add `getMovie(id)` to service and backend.

      this.movieService.getMovie(+id).subscribe({
        next: (data: any) => {
          this.movie = data;
          this.loading = false;
        },
        error: (err: any) => {
          console.error('Failed to load movie', err);
          this.loading = false;
        }
      });
    }
  }

  onSubmit(): void {
    this.loading = true;
    if (this.isEdit) {
      const id = this.route.snapshot.paramMap.get('id');
      this.movieService.updateMovie(+id!, this.movie).subscribe({
        next: () => {
          this.router.navigate(['/admin/movies']);
        },
        error: (err) => {
          console.error(err);
          this.loading = false;
        }
      });
    } else {
      this.movieService.addMovie(this.movie).subscribe({
        next: () => {
          this.router.navigate(['/admin/movies']);
        },
        error: (err) => {
          console.error(err);
          this.loading = false;
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/admin/movies']);
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.uploading = true;
      this.movieService.uploadImage(file).subscribe({
        next: (res: any) => {
          this.movie.poster_path = res.url;
          this.uploading = false;
        },
        error: (err: any) => {
          console.error('Upload failed', err);
          this.uploading = false;
          alert('Failed to upload image');
        }
      });
    }
  }
}
