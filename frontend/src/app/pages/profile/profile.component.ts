import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mx-auto p-4 max-w-2xl">
      <h1 class="text-3xl font-bold mb-6 text-white">My Profile</h1>
      
      <div *ngIf="message" [class]="messageType === 'success' ? 'feedback-message success' : 'feedback-message error'">
        {{ message }}
      </div>

      <div class="auth-card" *ngIf="user" style="max-width: 100%; min-height: auto;">
        <form (ngSubmit)="onSubmit()" #profileForm="ngForm">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="input-group">
              <label class="text-gray-300 block mb-2">First Name</label>
              <input type="text" [value]="user.firstName" disabled style="background: #444; color: #aaa; cursor: not-allowed;">
            </div>
            <div class="input-group">
              <label class="text-gray-300 block mb-2">Last Name</label>
              <input type="text" [value]="user.lastName" disabled style="background: #444; color: #aaa; cursor: not-allowed;">
            </div>
          </div>
          
          <div class="input-group">
            <label class="text-gray-300 block mb-2">Email</label>
            <input type="email" [value]="user.email" disabled style="background: #444; color: #aaa; cursor: not-allowed;">
          </div>

          <div class="input-group">
            <label class="text-gray-300 block mb-2">Phone</label>
            <input type="text" [(ngModel)]="user.phone" name="phone">
          </div>

          <div class="input-group">
            <label class="text-gray-300 block mb-2">Address</label>
            <input type="text" [(ngModel)]="user.address" name="address">
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="input-group">
              <label class="text-gray-300 block mb-2">City</label>
              <input type="text" [(ngModel)]="user.city" name="city">
            </div>
            <div class="input-group">
              <label class="text-gray-300 block mb-2">Country</label>
              <input type="text" [(ngModel)]="user.country" name="country">
            </div>
          </div>

          <div class="mt-6">
            <button type="submit" [disabled]="loading" class="btn-primary">
              {{ loading ? 'Saving...' : 'Update Profile' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class ProfileComponent implements OnInit {
  user: any = {};
  loading = false;
  message = '';
  messageType = '';

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.authService.getProfile().subscribe({
      next: (data) => {
        this.user = data;
      },
      error: (err) => {
        console.error('Failed to load profile', err);
        this.message = 'Failed to load profile data.';
        this.messageType = 'error';
      }
    });
  }

  onSubmit(): void {
    this.loading = true;
    this.message = '';

    this.authService.updateProfile(this.user).subscribe({
      next: (updatedUser) => {
        this.user = updatedUser;
        this.message = 'Profile updated successfully!';
        this.messageType = 'success';
        this.loading = false;
      },
      error: (err) => {
        console.error('Update failed', err);
        this.message = 'Failed to update profile.';
        this.messageType = 'error';
        this.loading = false;
      }
    });
  }
}
