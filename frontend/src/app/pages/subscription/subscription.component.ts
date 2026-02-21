import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { HeaderComponent } from '../../components/header/header.component';

@Component({
  selector: 'app-subscription',
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent],
  template: `
    <app-header></app-header>
    <div class="auth-wrapper" [style.padding]="showPaymentForm ? '0' : '4rem 0'">
      <div class="container text-center" [class.flex]="showPaymentForm" [class.justify-center]="showPaymentForm" [class.items-center]="showPaymentForm">
        
        <div *ngIf="!showPaymentForm">
          <h1 class="text-3xl font-bold mb-4" style="font-size: 3rem;">Upgrade to Premium</h1>
          <p class="text-secondary mb-12">Unlock exclusive movies and high-quality streaming.</p>

          <div class="flex justify-center gap-8 items-stretch">
            <!-- Free Plan (Current) -->
            <div class="auth-card" style="flex: 1; max-width: 350px; opacity: 0.7; border: 1px solid rgba(255,255,255,0.05);">
                <h3 class="text-xl font-bold mb-2">Free Plan</h3>
                <div class="text-3xl font-bold mb-6">$0 <span style="font-size: 1rem; color: #a0a0b0;">/mo</span></div>
                <ul style="text-align: left; list-style: none; padding: 0; margin-bottom: 2rem; color: #a0a0b0;">
                    <li class="mb-2">✔️ Watch public movies</li>
                    <li class="mb-2">✔️ Standard definition</li>
                    <li class="mb-2">❌ Premium content locked</li>
                </ul>
                <button class="btn-admin w-full" disabled>Current Plan</button>
            </div>

            <!-- Premium Plan (Target) -->
            <div class="auth-card" style="flex: 1; max-width: 350px; border: 2px solid var(--primary-accent); box-shadow: 0 0 30px rgba(127, 0, 255, 0.3);">
                <div class="badge-premium" style="position: absolute; top: -15px; left: 50%; transform: translateX(-50%); clip-path: none; border-radius: 20px;">MOST POPULAR</div>
                <h3 class="text-xl font-bold mb-2">Premium Plan</h3>
                <div class="text-3xl font-bold mb-6" style="color: var(--secondary-accent);">$9.99 <span style="font-size: 1rem; color: #a0a0b0;">/mo</span></div>
                <ul style="text-align: left; list-style: none; padding: 0; margin-bottom: 2rem;">
                    <li class="mb-2">✔️ Unlock ALL Premium movies</li>
                    <li class="mb-2">✔️ Ultra 4K Streaming</li>
                    <li class="mb-2">✔️ Ad-free experience</li>
                    <li class="mb-2">✔️ Offline downloads</li>
                </ul>
                <button (click)="goToPayment()" class="btn-primary w-full">Subscribe Now</button>
            </div>
          </div>
        </div>

        <!-- Mock Payment Form -->
        <div *ngIf="showPaymentForm" class="auth-card" style="max-width: 500px; margin: 0 auto;">
            <h2 class="text-3xl font-bold mb-6">Secure Payment</h2>
            
            <form (ngSubmit)="processPayment()">
              <div class="text-left mb-4">
                <label class="block mb-2 text-sm text-gray-400">Cardholder Name</label>
                <input type="text" [(ngModel)]="paymentData.cardName" name="cardName" placeholder="John Doe" required>
              </div>

              <div class="text-left mb-4">
                <label class="block mb-2 text-sm text-gray-400">Card Number</label>
                <div class="flex gap-2">
                <input type="text" [(ngModel)]="paymentData.cardNumber" name="cardNumber" placeholder="#### #### #### ####" style="flex: 3;" maxlength="16" required>
                <input type="text" [(ngModel)]="paymentData.cvc" name="cvc" placeholder="CVV/CVC" style="flex: 1;" maxlength="4" required>
              </div>
              </div>

              <div class="flex justify-between items-center mb-8" style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 12px;">
                <span>Total Due:</span>
                <span class="text-xl font-bold" style="color: var(--secondary-accent);">$9.99</span>
              </div>

              <div *ngIf="loading" class="feedback-message success">Processing payment...</div>
              <div *ngIf="error" class="feedback-message error">{{ error }}</div>

              <div class="flex gap-4">
                <button type="button" (click)="showPaymentForm = false" class="btn-admin" style="flex: 1;">Back</button>
                <button type="submit" class="btn-primary" style="flex: 2;" [disabled]="loading">Pay & Subscribe</button>
              </div>
            </form>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .text-secondary { color: #a0a0b0; }
  `]
})
export class SubscriptionComponent {
  showPaymentForm = false;
  loading = false;
  error = '';

  paymentData = {
    cardName: '',
    cardNumber: '',
    cvc: ''
  };

  private authService = inject(AuthService);
  private router = inject(Router);

  goToPayment() {
    this.showPaymentForm = true;
  }

  processPayment() {
    if (!this.paymentData.cardName || !this.paymentData.cardNumber || !this.paymentData.cvc) {
      this.error = "Veuillez remplir tous les champs.";
      return;
    }

    if (this.paymentData.cardNumber.length < 16) {
      this.error = "Numéro de carte invalide (16 chiffres requis).";
      return;
    }

    if (this.paymentData.cvc.length < 3) {
      this.error = "CVC invalide.";
      return;
    }

    this.loading = true;
    this.error = '';

    // Simulate network delay
    setTimeout(() => {
      this.authService.upgradeToPremium().subscribe({
        next: (res) => {
          this.loading = false;
          alert("Payment Successful! Welcome to Cinefy Premium.");
          this.router.navigate(['/home']);
        },
        error: (err) => {
          this.loading = false;
          this.error = err.error?.msg || "Payment declined. Please try again.";
          console.error("Payment Error:", err);
        }
      });
    }, 2000);
  }
}
