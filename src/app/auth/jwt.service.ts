import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  roles: string[];
  exp: number;
  iat: number;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root',
})
export class JwtService {
  private readonly TOKEN_KEY = 'access_token';

  constructor() {}

  /**
   * Get the stored JWT token
   */
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  /**
   * Set the JWT token in local storage
   */
  setToken(token: string): void {
    if (!token) {
      this.removeToken();
      return;
    }

    localStorage.setItem(this.TOKEN_KEY, token);
  }

  /**
   * Remove the JWT token from storage
   */
  removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  /**
   * Decode a JWT token
   */
  decodeToken(token: string): JwtPayload {
    if (!token) {
      throw new Error('No token provided');
    }

    try {
      const decoded = jwtDecode<JwtPayload>(token);

      // Validate required fields
      if (!decoded.sub || !decoded.exp) {
        throw new Error('Invalid token structure');
      }

      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: string): boolean {
    try {
      const decoded = this.decodeToken(token);
      const currentTime = Date.now() / 1000; // Convert to seconds
      return decoded.exp < currentTime;
    } catch (error) {
      return true; // Consider invalid tokens as expired
    }
  }

  /**
   * Get token expiration date
   */
  getTokenExpirationDate(token: string): Date | null {
    try {
      const decoded = this.decodeToken(token);
      return new Date(decoded.exp * 1000);
    } catch (error) {
      return null;
    }
  }

  /**
   * Get time until token expiration in seconds
   */
  getTokenExpirationInSeconds(token: string): number | null {
    try {
      const expirationDate = this.getTokenExpirationDate(token);
      if (!expirationDate) return null;

      const now = new Date();
      return Math.floor((expirationDate.getTime() - now.getTime()) / 1000);
    } catch (error) {
      return null;
    }
  }
}
