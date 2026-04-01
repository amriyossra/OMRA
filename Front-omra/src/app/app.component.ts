import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  
  constructor(private router: Router) {}

  ngOnInit() {
    // Écouter les changements de localStorage dans d'autres onglets
    window.addEventListener('storage', (event) => {
      if (event.key === 'token' || event.key === 'role') {
        console.log('🔄 Changement localStorage détecté dans un autre onglet:', event.key);
        console.log('🔄 Nouvelle valeur:', event.newValue);
        this.checkCurrentRouteAndRedirect();
      }
    });
    
    // Vérifier après chaque navigation
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.checkCurrentRouteAndRedirect();
    });
  }
  
  checkCurrentRouteAndRedirect() {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');
    const currentUrl = this.router.url;
    
    console.log('🔍 Vérification route:', currentUrl, 'Role:', userRole);
    
    if (!token) {
      // Si pas de token et pas sur une page publique, rediriger vers login
      if (!currentUrl.includes('/login') && !currentUrl.includes('/register') && !currentUrl.includes('/home') && !currentUrl.includes('/about') && !currentUrl.includes('/contact')) {
        this.router.navigate(['/login']);
      }
      return;
    }
    
    // Vérifier si la route correspond au rôle
    if (currentUrl.includes('pelerin-dashboard') && userRole !== 'pelerin') {
      this.redirectByRole(userRole);
    } else if (currentUrl.includes('agent-dashboard') && userRole !== 'agent') {
      this.redirectByRole(userRole);
    } else if (currentUrl.includes('admin-dashboard') && userRole !== 'admin') {
      this.redirectByRole(userRole);
    }
  }
  
  redirectByRole(role: string | null) {
    console.log('🔄 Redirection vers dashboard du rôle:', role);
    switch(role) {
      case 'pelerin':
        this.router.navigate(['/pelerin-dashboard']);
        break;
      case 'agent':
        this.router.navigate(['/agent-dashboard']);
        break;
      case 'admin':
        this.router.navigate(['/admin-dashboard']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}