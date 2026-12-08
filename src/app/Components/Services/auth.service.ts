import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Observable,
  switchMap,
  tap,
  catchError,
  throwError,
  finalize,
  shareReplay
} from 'rxjs';

export interface User {
  id: number;
  full_name: string;
  email: string;
  role: 'customer' | 'admin';
}

interface AuthResponse {
  message: string;
  access: string;
  refresh: string;
}

interface RefreshResponse {
  access: string;
  refresh?: string;
}

export interface RegisterData {
  full_name: string;
  email: string;
  phone?: string;
  password: string;
  confirm_password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private apiUrl = 'http://127.0.0.1:8000/api/auth/';

  private userSignal = signal<User | null>(this.loadUser());

  user = this.userSignal.asReadonly();

  accessToken = signal<string | null>(
    localStorage.getItem('access')
  );

  refreshToken = signal<string | null>(
    localStorage.getItem('refresh')
  );

  isAuthenticated = computed(() =>
    this.user() !== null && this.accessToken() !== null
  );

  isCustomer = computed(() =>
    this.user()?.role === 'customer'
  );

  isAdmin = computed(() =>
    this.user()?.role === 'admin'
  );

  private refreshRequest$: Observable<string> | null = null;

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

  // Login
  login(email: string, password: string): Observable<User> {
    return this.http.post<AuthResponse>(
      this.apiUrl + 'login/',
      { email, password }
    ).pipe(
      tap(response => {
        this.saveTokens(response.access, response.refresh);
      }),

      switchMap(() =>
        this.http.get<User>(this.apiUrl + 'me/')
      ),

      tap(user => {
        localStorage.setItem('user', JSON.stringify(user));
        this.userSignal.set(user);
      }),

      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  // Register
  register(data: RegisterData): Observable<User> {
    return this.http.post<AuthResponse>(
      this.apiUrl + 'register/',
      data
    ).pipe(
      tap(response => {
        this.saveTokens(response.access, response.refresh);
      }),

      switchMap(() =>
        this.http.get<User>(this.apiUrl + 'me/')
      ),

      tap(user => {
        localStorage.setItem('user', JSON.stringify(user));
        this.userSignal.set(user);
      }),

      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  // Save tokens
  private saveTokens(access: string, refresh: string): void {
    localStorage.setItem('access', access);
    localStorage.setItem('refresh', refresh);

    this.accessToken.set(access);
    this.refreshToken.set(refresh);
  }

  // Refresh access token
  refreshAccessToken(): Observable<string> {

    if (this.refreshRequest$) {
      return this.refreshRequest$;
    }

    const refresh = this.refreshToken();

    if (!refresh) {
      this.logout();
      return throwError(() => new Error('No refresh token available'));
    }

    this.refreshRequest$ = this.http.post<RefreshResponse>(
      this.apiUrl + 'token/refresh/',
      { refresh }
    ).pipe(
      tap(response => {
        const newRefresh = response.refresh ?? refresh;
        this.saveTokens(response.access, newRefresh);
      }),

      switchMap(response =>
        new Observable<string>(subscriber => {
          subscriber.next(response.access);
          subscriber.complete();
        })
      ),

      catchError(error => {
        this.logout();
        return throwError(() => error);
      }),

      finalize(() => {
        this.refreshRequest$ = null;
      }),

      shareReplay(1)
    );

    return this.refreshRequest$;
  }

  // Logout
  logout(): void {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user');

    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.userSignal.set(null);
  }
}