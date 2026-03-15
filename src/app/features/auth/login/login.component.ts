import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="login-container">
      <div class="left-panel">
        <div class="overlay"></div>
        <div class="content">
          <div class="logo">
            <svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
            </svg>
            <h1>SmartFactory</h1>
          </div>
          <h2>Industrial Intelligence redefined.</h2>
          <p>Orchestrate your entire production ecosystem with real-time precision and AI-driven insights.</p>
        </div>
      </div>
      
      <div class="right-panel">
        <div class="login-box">
          <div class="welcome-text">
            <h3>Welcome Back</h3>
            <p>Please enter your credentials to access the system</p>
          </div>

          <form (ngSubmit)="onLogin()" #loginForm="ngForm" class="login-form">
            <div class="input-group" [class.error]="error">
              <label>Username</label>
              <div class="input-wrapper">
                <svg viewBox="0 0 24 24" fill="none" class="input-icon">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
                </svg>
                <input type="text" [(ngModel)]="username" name="username" placeholder="Enter your username" required autocomplete="username">
              </div>
            </div>

            <div class="input-group" [class.error]="error">
              <label>Password</label>
              <div class="input-wrapper">
                <svg viewBox="0 0 24 24" fill="none" class="input-icon">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" stroke-width="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" stroke-width="2"/>
                </svg>
                <input type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required autocomplete="current-password">
              </div>
            </div>

            <div class="error-message" *ngIf="error">
              Invalid credentials. Please contact your system administrator.
            </div>

            <div class="form-options">
              <label class="checkbox-container">
                <input type="checkbox" checked>
                <span class="checkmark"></span>
                Remember me
              </label>
              <a href="#" class="forgot-link">Forgot password?</a>
            </div>

            <button type="submit" class="btn-signin" [disabled]="loading || !loginForm.valid">
              <span *ngIf="!loading">Sign In to Dashboard</span>
              <span *ngIf="loading" class="loader"></span>
            </button>
          </form>

          <div class="footer">
            <p>© 2026 SmartFactory Systems Inc. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .login-container {
      display: flex;
      height: 100vh;
      width: 100vw;
      overflow: hidden;
      background: #ffffff;
      font-family: 'Inter', sans-serif;
    }

    .left-panel {
      flex: 1.2;
      position: relative;
      background-image: url('https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=2070&auto=format&fit=crop');
      background-size: cover;
      background-position: center;
      display: flex;
      align-items: center;
      padding: 0 80px;
      color: white;

      .overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(79, 70, 229, 0.8) 0%, rgba(30, 27, 75, 0.9) 100%);
      }

      .content {
        position: relative;
        z-index: 10;
        max-width: 500px;

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 40px;
          
          .icon-svg {
            width: 40px;
            height: 40px;
            color: #818cf8;
          }

          h1 {
            font-size: 28px;
            font-weight: 800;
            letter-spacing: -0.5px;
            color: #fff;
            margin: 0;
          }
        }

        h2 {
          font-size: 48px;
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 24px;
          color: #fff;
          letter-spacing: -1.5px;
        }

        p {
          font-size: 18px;
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.6;
          font-weight: 400;
        }
      }
    }

    .right-panel {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8fafc;
      padding: 40px;
    }

    .login-box {
      width: 100%;
      max-width: 440px;
      padding: 40px;
      background: #ffffff;
      border-radius: 24px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
      border: 1px solid #f1f5f9;

      .welcome-text {
        margin-bottom: 40px;
        h3 {
          font-size: 32px;
          font-weight: 800;
          color: #0f172a;
          margin-bottom: 8px;
          letter-spacing: -0.5px;
        }
        p {
          color: #64748b;
          font-size: 15px;
          font-weight: 500;
        }
      }
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 8px;

      label {
        font-size: 13px;
        font-weight: 700;
        color: #475569;
      }

      .input-wrapper {
        position: relative;
        display: flex;
        align-items: center;

        .input-icon {
          position: absolute;
          left: 16px;
          width: 20px;
          height: 20px;
          color: #94a3b8;
        }

        input {
          width: 100%;
          padding: 14px 16px 14px 50px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          font-size: 15px;
          font-weight: 500;
          color: #1e293b;
          transition: all 0.2s;

          &:focus {
            outline: none;
            border-color: #4f46e5;
            background: #ffffff;
            box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.1);
          }
        }
      }

      &.error {
        input {
          border-color: #ef4444;
          &:focus { box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1); }
        }
      }
    }

    .error-message {
      color: #ef4444;
      font-size: 13px;
      font-weight: 600;
      padding: 12px;
      background: #fef2f2;
      border-radius: 8px;
    }

    .form-options {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;

      .checkbox-container {
        display: flex;
        align-items: center;
        gap: 8px;
        color: #475569;
        font-weight: 500;
        cursor: pointer;
        
        input { display: none; }
        .checkmark {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 2px solid #e2e8f0;
          position: relative;
          transition: 0.2s;
        }
        input:checked + .checkmark {
          background: #4f46e5;
          border-color: #4f46e5;
          &::after {
            content: '✓';
            position: absolute;
            color: white;
            font-size: 12px;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
          }
        }
      }

      .forgot-link {
        color: #4f46e5;
        text-decoration: none;
        font-weight: 600;
        &:hover { text-decoration: underline; }
      }
    }

    .btn-signin {
      padding: 16px;
      border-radius: 12px;
      background: #4f46e5;
      color: white;
      font-weight: 700;
      font-size: 16px;
      border: none;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.3);

      &:hover:not(:disabled) {
        transform: translateY(-2px);
        background: #4338ca;
        box-shadow: 0 20px 25px -5px rgba(79, 70, 229, 0.4);
      }

      &:active:not(:disabled) {
        transform: translateY(0);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        box-shadow: none;
      }
    }

    .footer {
      margin-top: 40px;
      text-align: center;
      p {
        font-size: 12px;
        color: #94a3b8;
        font-weight: 500;
      }
    }

    @media (max-width: 1024px) {
      .left-panel { display: none; }
      .right-panel { flex: 1; background: #fff; }
    }
  `]
})
export class LoginComponent {
    username = '';
    password = '';
    error = false;
    loading = false;

    constructor(private authService: AuthService, private router: Router) { }

    onLogin() {
        this.loading = true;
        this.error = false;

        // Simulate network delay
        setTimeout(() => {
            const success = this.authService.login(this.username, this.password);
            if (success) {
                this.router.navigate(['/dashboard']);
            } else {
                this.error = true;
            }
            this.loading = false;
        }, 1000);
    }
}
