import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { HomeComponent } from './pages/home/home.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { MovieManagementComponent } from './pages/movie-management/movie-management.component';
import { MovieFormComponent } from './pages/movie-form/movie-form.component';
import { UserManagementComponent } from './pages/user-management/user-management.component';
import { SubscriptionComponent } from './pages/subscription/subscription.component';
import { WatchComponent } from './pages/watch/watch.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

import { LandingComponent } from './pages/landing/landing.component';

export const routes: Routes = [
    { path: '', component: LandingComponent, pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'home', component: HomeComponent, canActivate: [authGuard] },
    { path: 'profile', component: ProfileComponent, canActivate: [authGuard] },
    { path: 'subscription', component: SubscriptionComponent, canActivate: [authGuard] },
    { path: 'watch/:id', component: WatchComponent, canActivate: [authGuard] },

    // Admin Routes Protected by adminGuard
    { path: 'admin/movies', component: MovieManagementComponent, canActivate: [authGuard, adminGuard] },
    { path: 'admin/movies/add', component: MovieFormComponent, canActivate: [authGuard, adminGuard] },
    { path: 'admin/movies/edit/:id', component: MovieFormComponent, canActivate: [adminGuard] }, // Modified canActivate
    { path: 'admin/users', component: UserManagementComponent, canActivate: [authGuard, adminGuard] }
];