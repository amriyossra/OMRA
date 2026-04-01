import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private router: Router, private auth: AuthService) {}

canActivate(route: ActivatedRouteSnapshot): boolean {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  const requiredRoles = route.data['roles'] as string[];

  console.log('🎭 ========== ROLE GUARD ==========');
  console.log('🎭 Token présent:', !!token);
  console.log('🎭 Token value:', token ? token.substring(0, 20) + '...' : 'null');
  console.log('🎭 User role localStorage:', userRole);
  console.log('🎭 Required roles:', requiredRoles);
  console.log('🎭 Current route:', route.routeConfig?.path);
  console.log('🎭 Full localStorage:', {
    token: localStorage.getItem('token'),
    role: localStorage.getItem('role'),
    user: localStorage.getItem('user')
  });

  if (!token) {
    console.log('❌ RoleGuard - Pas de token, redirection login');
    this.router.navigate(['/login']);
    return false;
  }

  if (!userRole) {
    console.log('❌ RoleGuard - Pas de rôle, redirection login');
    this.router.navigate(['/login']);
    return false;
  }

  // Vérifier si l'utilisateur a le rôle requis
  if (requiredRoles && requiredRoles.includes(userRole)) {
    console.log(`✅ RoleGuard - Accès autorisé pour: ${userRole}`);
    return true;
  }

  // Redirection selon le rôle
  console.log(`❌ RoleGuard - Rôle non autorisé: ${userRole} pour ${requiredRoles}`);
  const redirects: any = {
    'pelerin': '/pelerin-dashboard',
    'agent': '/agent-dashboard',
    'admin': '/admin-dashboard'
  };

  if (redirects[userRole]) {
    console.log(`🔄 RoleGuard - Redirection vers: ${redirects[userRole]}`);
    this.router.navigate([redirects[userRole]]);
  } else {
    console.log('🔄 RoleGuard - Redirection vers login');
    this.router.navigate(['/login']);
  }
  
  return false;
}
}