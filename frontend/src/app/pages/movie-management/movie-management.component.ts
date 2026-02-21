import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-movie-management',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container mx-auto p-4">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-3xl font-bold text-white">Manage Movies</h1>
        <a routerLink="/admin/movies/add" class="bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded transition duration-200">
          + Add New Movie
        </a>
      </div>

      <div *ngIf="loading" class="text-white text-center">Loading movies...</div>

      <div class="bg-gray-800 rounded-lg shadow-lg overflow-hidden" *ngIf="!loading">
        <table class="w-full text-left text-gray-300">
          <thead class="bg-gray-700 text-gray-100 uppercase text-sm">
            <tr>
              <th>Title</th>
              <th>Release Date</th>
              <th>Popularity</th>
              <th class="text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="text-sm">
            <tr *ngFor="let movie of movies" class="border-b border-gray-700 hover:bg-gray-750">
              <td class="py-3 px-6 font-medium text-white">{{ movie.title }}</td>
              <td class="py-3 px-6">{{ movie.release_date }}</td>
              <td class="py-3 px-6">{{ movie.popularity | number:'1.0-1' }}</td>
              <td class="py-3 px-6 text-center">
                <div class="flex item-center justify-center space-x-2">
                  <a [routerLink]="['/admin/movies/edit', movie.id]" class="btn-icon bg-blue-600" title="Edit" style="display:inline-flex; width:32px; height:32px; justify-content:center; align-items:center; border-radius:50%; background-color:#2196f3;">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4" style="width:16px; height:16px;">
                      <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                    </svg>
                  </a>
                  <button (click)="deleteMovie(movie.id)" class="btn-icon bg-red-600" title="Delete" style="display:inline-flex; width:32px; height:32px; justify-content:center; align-items:center; border-radius:50%; border:none; cursor:pointer;">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4" style="width:16px; height:16px;">
                      <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Simple Pagination -->
      <div class="flex justify-center mt-6 space-x-2" *ngIf="movies.length > 0">
        <button (click)="changePage(currentPage - 1)" [disabled]="currentPage === 1" class="px-4 py-2 bg-gray-700 text-white rounded disabled:opacity-50">Previous</button>
        <span class="px-4 py-2 text-gray-300">Page {{ currentPage }} of {{ totalPages }}</span>
        <button (click)="changePage(currentPage + 1)" [disabled]="currentPage === totalPages" class="px-4 py-2 bg-gray-700 text-white rounded disabled:opacity-50">Next</button>
      </div>
    </div>
  `,
  styles: []
})
export class MovieManagementComponent implements OnInit {
  movies: any[] = [];
  loading = false;
  currentPage = 1;
  totalPages = 1;

  constructor(private movieService: MovieService) { }

  ngOnInit(): void {
    this.loadMovies();
  }

  loadMovies(): void {
    this.loading = true;
    this.movieService.getMovies(this.currentPage).subscribe({
      next: (data) => {
        this.movies = data.movies;
        this.totalPages = data.pages;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load movies', err);
        this.loading = false;
      }
    });
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadMovies();
    }
  }

  deleteMovie(id: number): void {
    if (confirm('Are you sure you want to delete this movie? This cannot be undone.')) {
      this.movieService.deleteMovie(id).subscribe({
        next: () => {
          this.loadMovies(); // Reload list
        },
        error: (err) => {
          console.error('Failed to delete movie', err);
          alert('Failed to delete movie');
        }
      });
    }
  }
}
