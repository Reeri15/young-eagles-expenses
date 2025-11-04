import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RequestService } from './request.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="login-header">
          <h1>Young Eagles Daycare</h1>
          <h2>Finance Manager Login</h2>
        </div>
        
        <form (ngSubmit)="login()" class="login-form" novalidate>
          <div class="input-group">
            <label for="username" class="sr-only">Username</label>
            <input 
              type="text" 
              id="username"
              [(ngModel)]="credentials.username"
              name="username"
              placeholder="Username"
              required
              class="login-input" />
          </div>
          
          <div class="input-group">
            <label for="password" class="sr-only">Password</label>
            <input 
              type="password" 
              id="password"
              [(ngModel)]="credentials.password"
              name="password"
              placeholder="Password"
              required
              class="login-input" />
          </div>
          
          <div *ngIf="errorMessage" class="error-message" role="alert">
            {{ errorMessage }}
          </div>
          
          <button type="submit" [disabled]="isLoading" class="login-btn">
            <span *ngIf="isLoading">Logging in...</span>
            <span *ngIf="!isLoading">Login</span>
          </button>
        </form>
        
        <div class="login-info">
          <p><strong>Demo Credentials:</strong></p>
          <p>Username: <code>finance.manager</code></p>
          <p>Password: <code>daycare2025</code></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #f5f5f5;
      padding: 16px;
    }

    .login-card {
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1);
      border: 1px solid #e8eaed;
      padding: 40px;
      width: 100%;
      max-width: 400px;
    }

    .login-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .login-header h1 {
      font-size: 1.5rem;
      font-weight: 500;
      color: #1f1f1f;
      margin: 0 0 8px 0;
    }

    .login-header h2 {
      font-size: 1.125rem;
      font-weight: 400;
      color: #5f6368;
      margin: 0;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .login-input {
      padding: 12px 16px;
      border: 1px solid #dadce0;
      border-radius: 4px;
      font-size: 1rem;
      font-family: inherit;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
      background-color: #ffffff;
      color: #202124;
    }

    .login-input:focus {
      outline: none;
      border-color: #1a73e8;
      box-shadow: 0 0 0 1px #1a73e8;
    }

    .login-input::placeholder {
      color: #5f6368;
    }

    .login-btn {
      padding: 12px 24px;
      background-color: #1a73e8;
      color: #ffffff;
      border: none;
      border-radius: 4px;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s ease, box-shadow 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 0.25px;
      margin-top: 8px;
    }

    .login-btn:hover:not(:disabled) {
      background-color: #1557b0;
      box-shadow: 0 1px 2px rgba(26, 115, 232, 0.45);
    }

    .login-btn:disabled {
      background-color: #dadce0;
      cursor: not-allowed;
    }

    .error-message {
      background-color: #fce8e6;
      color: #d93025;
      padding: 12px 16px;
      border-radius: 4px;
      border: 1px solid #f28b82;
      font-size: 0.875rem;
    }

    .login-info {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e8eaed;
      font-size: 0.875rem;
      color: #5f6368;
      text-align: center;
    }

    .login-info code {
      background-color: #f1f3f4;
      padding: 2px 4px;
      border-radius: 4px;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      color: #1a73e8;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  `]
})
export class LoginComponent {
  credentials = {
    username: '',
    password: ''
  };
  
  errorMessage = '';
  isLoading = false;

  constructor(
    private requestService: RequestService,
    private router: Router
  ) {}

  login(): void {
    if (!this.credentials.username || !this.credentials.password) {
      this.errorMessage = 'Please enter both username and password';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.requestService.login(this.credentials.username, this.credentials.password)
      .subscribe({
        next: (response) => {
          if (response.success && response.user && response.token) {
            this.requestService.setCurrentUser(response.user, response.token);
            this.router.navigate(['/dashboard']);
          } else {
            this.errorMessage = response.message || 'Login failed';
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Login failed. Please try again.';
          this.isLoading = false;
        }
      });
  }
}
