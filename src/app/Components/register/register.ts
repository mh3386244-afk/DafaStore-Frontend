import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../Services/auth.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {

  private authService = inject(AuthService);
  private router = inject(Router);

  Model = {
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: ''
  };

  isLoading = false;
  errorMessage = '';

  Onsubmit(x: any) {

    if (!x.valid || this.isLoading) {
      return;
    }

    if (this.Model.password !== this.Model.confirm_password) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    const registerData = {
      full_name: this.Model.full_name.trim(),
      email: this.Model.email.trim().toLowerCase(),
      ...(this.Model.phone.trim()
        ? { phone: this.Model.phone.trim() }
        : {}),
      password: this.Model.password,
      confirm_password: this.Model.confirm_password
    };

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.register(registerData).subscribe({

      next: (user) => {
        this.isLoading = false;

        console.log('Registration successful:', user);

        this.router.navigate(['/Products']);
      },

      error: (error) => {
        this.isLoading = false;

        if (error.status === 0) {
          this.errorMessage = 'Cannot connect to the server.';
        } else if (error.status === 400) {
          const errors = error.error;

          this.errorMessage =
            errors?.email?.[0] ||
            errors?.phone?.[0] ||
            errors?.password?.[0] ||
            errors?.confirm_password?.[0] ||
            errors?.error ||
            'Please check your registration details.';
        } else {
          this.errorMessage =
            error.error?.error || 'Registration failed. Please try again.';
        }

        console.error('Registration error:', error);
      }

    });
  }
}