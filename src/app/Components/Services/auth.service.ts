import { Injectable, signal, computed } from '@angular/core';

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: 'customer' | 'admin';
}

export interface LoginResponse {
  message: string;
  access: string;
  refresh: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private userSignal = signal<User | null>(this.loadUser());

  user = this.userSignal.asReadonly();

  accessToken = signal<string | null>(
    localStorage.getItem('access')
  );

  refreshToken = signal<string | null>(
    localStorage.getItem('refresh')
  );

  isAuthenticated = computed(() => this.user() !== null);

  isCustomer = computed(() => this.user()?.role === 'customer');

  isAdmin = computed(() => this.user()?.role === 'admin');

  private loadUser(): User | null {
    const savedUser = localStorage.getItem('user');

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser) as User;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }

  setSession(response: LoginResponse): void {

    localStorage.setItem('access', response.access);
    localStorage.setItem('refresh', response.refresh);
    localStorage.setItem('user', JSON.stringify(response.user));

    this.accessToken.set(response.access);
    this.refreshToken.set(response.refresh);
    this.userSignal.set(response.user);

  }

  logout(): void {

    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');

    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.userSignal.set(null);

  }

}