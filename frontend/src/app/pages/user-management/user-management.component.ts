import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
    selector: 'app-user-management',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="container" style="padding-top: 2rem;">
      <div class="flex items-center gap-4 mb-8">
        <a routerLink="/home" class="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-white transition-all" title="Back to Home">
          <span style="font-size: 1.2rem;">🏠</span>
        </a>
        <h2 class="text-3xl font-bold">Manage Users</h2>
      </div>
      
      <div *ngIf="errorMessage" class="feedback-message error">{{ errorMessage }}</div>
      <div *ngIf="successMessage" class="feedback-message success">{{ successMessage }}</div>

      <!-- Users Grid -->
      <div class="users-grid">
        <div *ngFor="let user of users" class="user-row flex justify-between items-center p-4 mb-4" 
             style="background: rgba(255,255,255,0.05); border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);">
            
            <div>
                <h4 class="font-bold">{{ user.firstName }} {{ user.lastName }}</h4>
                <p style="color: #a0a0b0; font-size: 0.9rem;">{{ user.email }}</p>
                <span *ngIf="user.isAdmin" class="badge-premium" style="position: static; margin-left: 0; display: inline-block; margin-top: 5px; font-size: 0.6rem;">Admin</span>
            </div>

            <div class="flex gap-2">
                <button (click)="openEditModal(user)" class="btn-primary" style="padding: 0.4rem 1rem; font-size: 0.8rem; background: var(--secondary-accent); color: black;">Edit</button>
                <button *ngIf="!user.isAdmin" (click)="deleteUser(user.id)" class="btn-admin" style="background: rgba(255, 0, 100, 0.2); border-color: red; color: red;">Delete</button>
            </div>
        </div>
      </div>

      <!-- Edit Modal -->
      <div *ngIf="editingUser" class="modal-overlay">
        <div class="modal-content auth-card">
            <h3 class="text-xl font-bold mb-4">Edit User</h3>
            
            <label class="block mb-2 text-sm text-gray-400">First Name</label>
            <input [(ngModel)]="editingUser.firstName" placeholder="First Name">

            <label class="block mb-2 text-sm text-gray-400">Last Name</label>
            <input [(ngModel)]="editingUser.lastName" placeholder="Last Name">

            <label class="block mb-2 text-sm text-gray-400">Email</label>
            <input [(ngModel)]="editingUser.email" placeholder="Email">

            <label class="block mb-2 text-sm text-gray-400">Role</label>
            <select [(ngModel)]="editingUser.isAdmin" style="background: var(--bg-deep); color: white; padding: 10px; border-radius: 8px; width: 100%; border: 1px solid #444;">
                <option [ngValue]="false">Regular User</option>
                <option [ngValue]="true">Admin</option>
            </select>

            <div class="flex gap-4 mt-6 justify-end">
                <button (click)="cancelEdit()" class="btn-admin">Cancel</button>
                <button (click)="saveEdit()" class="btn-primary">Save Changes</button>
            </div>
        </div>
      </div>

    </div>
  `,
    styles: [`
    .users-grid { max-width: 800px; margin: 0 auto; }
    .modal-overlay {
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.8); backdrop-filter: blur(5px);
        display: flex; justify-content: center; align-items: center; z-index: 1000;
    }
  `]
})
export class UserManagementComponent implements OnInit {
    users: any[] = [];
    errorMessage: string = '';
    successMessage: string = '';

    // Editing State
    editingUser: any = null;

    private http = inject(HttpClient);
    private authService = inject(AuthService);
    private apiUrl = 'http://127.0.0.1:5000/api/admin/users';

    ngOnInit() {
        this.loadUsers();
    }

    loadUsers() {
        const token = this.authService.getToken();
        const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

        this.http.get<any[]>(this.apiUrl, { headers }).subscribe({
            next: (data) => this.users = data,
            error: (err) => this.errorMessage = 'Failed to load users'
        });
    }

    deleteUser(id: number) {
        if (!confirm('Delete this user?')) return;

        const token = this.authService.getToken();
        const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

        this.http.delete(`${this.apiUrl}/${id}`, { headers }).subscribe({
            next: () => {
                this.successMessage = 'User deleted';
                this.loadUsers();
                setTimeout(() => this.successMessage = '', 3000);
            },
            error: (err) => this.errorMessage = err.error.msg || 'Failed to delete'
        });
    }

    openEditModal(user: any) {
        // Clone the user object to avoid real-time updates in the list before saving
        this.editingUser = { ...user };
    }

    cancelEdit() {
        this.editingUser = null;
    }

    saveEdit() {
        if (!this.editingUser) return;

        this.authService.updateUser(this.editingUser.id, this.editingUser).subscribe({
            next: (updatedUser) => {
                this.successMessage = 'User updated successfully';
                this.editingUser = null;
                this.loadUsers(); // Refresh list
                setTimeout(() => this.successMessage = '', 3000);
            },
            error: (err) => {
                console.error(err);
                this.errorMessage = err.error?.msg || 'Failed to update user';
            }
        });
    }
}
