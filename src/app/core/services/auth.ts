import { Service, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import type { AuthResponse } from '../models/auth-response';
import type { LoginRequest } from '../models/login-request';
import type { RegisterRequest } from '../models/register-request';
import { environment } from '../../../environments/environment';

interface JwtPayload {
  sub: string;
  roles: string[];
  exp: number;
}

@Service()
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly storageKey = 'fm-commerce-token';

  private readonly tokenSignal = signal<string | null>(this.loadToken());

  readonly token = this.tokenSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.tokenSignal() !== null);

  readonly roles = computed(() => {
    const token = this.tokenSignal();

    if (!token) {
      return [];
    }

    try {
      const payload = jwtDecode<JwtPayload>(token);

      if (payload.exp * 1000 <= Date.now()) {
        return [];
      }

      return payload.roles ?? [];
    } catch {
      return [];
    }
  });

  readonly isAdmin = computed(() => this.roles().includes('ROLE_ADMIN'));

  private loadToken(): string | null {
    try {
      if (typeof localStorage === 'undefined') {
        return null;
      }

      return localStorage.getItem(this.storageKey);
    } catch {
      return null;
    }
  }

  private saveToken(token: string): void {
    this.tokenSignal.set(token);

    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.storageKey, token);
      }
    } catch {
      // Le token reste disponible en mémoire.
    }
  }

  register(request: RegisterRequest) {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, request)
      .pipe(tap((response) => this.saveToken(response.accessToken)));
  }

  login(request: LoginRequest) {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, request)
      .pipe(tap((response) => this.saveToken(response.accessToken)));
  }

  logout(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(this.storageKey);
      }
    } catch {
      // La déconnexion reste possible en mémoire.
    }

    this.tokenSignal.set(null);
  }

  forgotPassword(email: string) {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email }, { responseType: 'text' });
  }

  resetPassword(token: string, newPassword: string) {
    return this.http.post(
      `${this.apiUrl}/reset-password`,
      { token, newPassword },
      { responseType: 'text' },
    );
  }
}
