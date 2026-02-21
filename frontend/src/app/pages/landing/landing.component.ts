import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MovieService } from '../../services/movie.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);

  posters: string[] = [];
  openFaq: number | null = null;
  faq = [
    { q: "What is Cinefy?", a: "Cinefy is a streaming service that offers a wide selection of movies and series on thousands of internet-connected devices." },
    { q: "How much does Cinefy cost?", a: "Watch Cinefy on your smartphone, tablet, Smart TV, computer or streaming device, all for a fixed monthly fee. Plans range from US$3.99 to US$10.99 per month." },
    { q: "Where can I watch Cinefy?", a: "Cinefy is everywhere. Sign in to your account to watch Cinefy online at cinefy.com from your computer or any internet-connected device." },
    { q: "How do I cancel?", a: "Cinefy is flexible. No pesky contracts, no commitments. You can easily cancel your membership online in two clicks." },
    { q: "What can I watch on Cinefy?", a: "Cinefy offers an extensive library of feature films, documentaries, series, anime, and more." }
  ];

  constructor() {
    // High-quality TMDB posters for the background grid
    const samplePosters = [
      'https://image.tmdb.org/t/p/w300/iuFNMS8U5fw3ybiJ07Y9ITeTg9i.jpg',
      'https://image.tmdb.org/t/p/w300/oU9m9M9H70NE6qVjABP651V96qb.jpg',
      'https://image.tmdb.org/t/p/w300/8Gxv8mSbtpPnR7I9DdfqQZJ9jZT.jpg',
      'https://image.tmdb.org/t/p/w300/1X67tYF7N9sh9sN9yF6LzI9vN0O.jpg',
      'https://image.tmdb.org/t/p/w300/rXfAtnEw2fLpS7796S38y5c9L7G.jpg',
      'https://image.tmdb.org/t/p/w300/77S9Qq8Pr4mN3iIpxG3tS4tOnI.jpg',
      'https://image.tmdb.org/t/p/w300/w87InS6Y3YQX9lyp9hQZ9quZABH.jpg',
      'https://image.tmdb.org/t/p/w300/vZloYm7pS72MGvWmOQ3N3vI7Sqc.jpg'
    ];
    // Fill the grid with 48 items
    for (let i = 0; i < 48; i++) {
      this.posters.push(samplePosters[i % samplePosters.length]);
    }
  }

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }

  toggleFaq(index: number) {
    this.openFaq = this.openFaq === index ? null : index;
  }
}
