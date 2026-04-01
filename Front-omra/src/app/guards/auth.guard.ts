import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private router: Router, private auth: AuthService) {}

  canActivate(): boolean {
    const token = localStorage.getItem('token');
    const isAuth = this.auth.isAuthenticated();
    
    console.log('🔒 AuthGuard - Token existe:', !!token);
    console.log('🔒 AuthGuard - isAuthenticated:', isAuth);
    
    if (token && isAuth) {
      return true;
    }
    
    console.log('❌ AuthGuard - Non authentifié, redirection vers login');
    this.router.navigate(['/login']);
    return false;
  }
}