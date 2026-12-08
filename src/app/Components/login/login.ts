import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../Services/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  private authService = inject(AuthService);
  private router = inject(Router);

  Model = {
    email: '',
    password: ''
  };

  isLoading = false;
  errorMessage = '';

  Onsubmit(x: any) {

    if (!x.valid || this.isLoading) {
      return;
    }

    const loginData = {
      email: this.Model.email.trim().toLowerCase(),
      password: this.Model.password
    };

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(
      loginData.email,
      loginData.password
    ).subscribe({

      next: (user) => {
        this.isLoading = false;
        console.log('Login successful:', user);
        this.router.navigate(['/Products']);
      },

      error: (error) => {
        this.isLoading = false;

        if (error.status === 401) {
          this.errorMessage = 'Invalid email or password.';
        } else if (error.status === 0) {
          this.errorMessage = 'Cannot connect to the server.';
        } else {
          this.errorMessage =
            error.error?.error || 'Login failed. Please try again.';
        }

        console.error('Login error:', error);
      }

    });
  }
}