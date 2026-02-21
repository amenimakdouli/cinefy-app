import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { MovieService } from '../../services/movie.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);
  movieService = inject(MovieService);
  logoUrl: string = 'assets/logo.png';

  ngOnInit() {
    const savedLogo = localStorage.getItem('app_logo');
    if (savedLogo) {
      this.logoUrl = savedLogo;
    }

    if (this.isLoggedIn()) {
      this.authService.getProfile().subscribe({
        next: (profile: any) => localStorage.setItem('user_profile', JSON.stringify(profile)),
        error: (err: any) => console.error("Profile sync failed", err)
      });
    }
  }

  isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  isAdmin() {
    return this.authService.isAdmin();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file && this.isAdmin()) {
      this.movieService.uploadImage(file).subscribe({
        next: (res: any) => {
          this.logoUrl = res.url;
          localStorage.setItem('app_logo', res.url);
          alert('Site logo updated successfully!');
        },
        error: (err: any) => {
          console.error("Logo upload failed", err);
          alert('Failed to update logo');
        }
      });
    }
  }
}