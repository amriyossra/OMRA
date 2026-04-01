// services/user-state.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class UserStateService {
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  private userRoleSubject = new BehaviorSubject<string | null>(null);

  isLoggedIn$ = this.isLoggedInSubject.asObservable();
  userRole$ = this.userRoleSubject.asObservable();

  constructor(private authService: AuthService) {
    this.updateState();
    
    // Écouter les changements d'authentification
    this.authService.currentUser.subscribe(() => {
      this.updateState();
    });
  }

  private updateState() {
    const isLoggedIn = this.authService.isAuthenticated();
    const role = this.getUserRoleFromStorage();
    
    this.isLoggedInSubject.next(isLoggedIn);
    this.userRoleSubject.next(role);
    
    console.log('UserStateService - Connecté:', isLoggedIn, 'Rôle:', role);
  }

  getUserRoleFromStorage(): string | null {
    return localStorage.getItem('role');
  }

  getCurrentRole(): string | null {
    return this.userRoleSubject.value;
  }

  isLoggedIn(): boolean {
    return this.isLoggedInSubject.value;
  }

  isAdmin(): boolean {
    return this.getCurrentRole() === 'admin';
  }

  isAgent(): boolean {
    return this.getCurrentRole() === 'agent';
  }

  isPelerin(): boolean {
    return this.getCurrentRole() === 'pelerin';
  }
}