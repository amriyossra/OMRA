// components/header/header.component.ts

import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { MessageService } from '../../services/message.service';
import { NotificationsService } from '../../services/notifications';
import { ReservationService } from '../../services/reservation';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  standalone: false
})
export class HeaderComponent implements OnInit, OnDestroy {
  // États UI
  isScrolled: boolean = false;
  isMobileMenuOpen: boolean = false;
  isDropdownOpen: boolean = false;
  
  // Données utilisateur
  isLoggedIn: boolean = false;
  userRole: string = '';
  userName: string = '';
  userEmail: string = '';
  userAvatar: string = 'https://ui-avatars.com/api/?name=User&background=0A5C36&color=fff&size=128';
  
  // Compteurs
  unreadCount: number = 0;
  unreadMessagesCount: number = 0;
  reservationsCount: number = 0;

  // Subscriptions
  private subscriptions: Subscription = new Subscription();

  constructor(
    private authService: AuthService,
    private messageService: MessageService,
    private notificationsService: NotificationsService,
    private reservationService: ReservationService,
    private router: Router
  ) {}

  ngOnInit() {
    this.checkAuthStatus();
    this.loadUserData();
    this.loadUnreadNotifications();
    this.loadUnreadMessages();
    this.loadReservationsCount();
    
    // Écouter les changements d'authentification
    this.subscriptions.add(
      this.authService.currentUser.subscribe(() => {
        this.checkAuthStatus();
        this.loadUserData();
        this.loadUnreadNotifications();
        this.loadUnreadMessages();
        this.loadReservationsCount();
      })
    );
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  /**
   * Vérifie si l'utilisateur est connecté
   */
  checkAuthStatus() {
    this.isLoggedIn = this.authService.isAuthenticated();
    if (this.isLoggedIn) {
      const user = this.authService.getCurrentUser();
      if (user) {
        this.userRole = user.role || 'user';
      }
    }
  }

  /**
   * Charge les données de l'utilisateur connecté
   */
  loadUserData() {
    const user = this.authService.getCurrentUser();
    if (user) {
      // Nom complet
      if (user.prenom && user.nom) {
        this.userName = `${user.prenom} ${user.nom}`;
      } else if (user.name) {
        this.userName = user.name;
      } else if (user.nom) {
        this.userName = user.nom;
      } else {
        this.userName = 'Utilisateur';
      }
      
      // Email
      this.userEmail = user.email || '';
      
      // Avatar
      const initials = this.getInitials(this.userName);
      this.userAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=0A5C36&color=fff&size=128&bold=true&length=2`;
    }
  }

  /**
   * Récupère les initiales du nom
   */
  getInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  /**
   * Charge le nombre de notifications non lues
   */
  loadUnreadNotifications() {
    if (!this.isLoggedIn) return;
    
    this.notificationsService.getUnreadCount().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.unreadCount = res.count;
          console.log('🔔 Notifications non lues:', this.unreadCount);
        }
      },
      error: (err) => {
        console.error('Erreur chargement notifications:', err);
      }
    });
  }

  /**
   * Charge le nombre de messages non lus
   */
  loadUnreadMessages() {
    if (!this.isLoggedIn) return;
    
    this.messageService.getUnreadCount().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.unreadMessagesCount = res.count;
          console.log('💬 Messages non lus:', this.unreadMessagesCount);
        }
      },
      error: (err) => {
        console.error('Erreur chargement messages non lus:', err);
      }
    });
  }

  /**
   * Charge le nombre de réservations
   */
  loadReservationsCount() {
    if (!this.isLoggedIn) return;
    
    const user = this.authService.getCurrentUser();
    if (!user || !user.id) return;
    
    if (this.userRole === 'pelerin') {
      this.reservationService.getUserReservations(user.id).subscribe({
        next: (res: any) => {
          if (res.success && res.data) {
            this.reservationsCount = res.data.length;
          }
        },
        error: (err) => {
          console.error('Erreur chargement réservations:', err);
        }
      });
    } else if (this.userRole === 'agent') {
      this.reservationService.getPendingReservations().subscribe({
        next: (res: any) => {
          if (res.success && res.data) {
            this.reservationsCount = res.data.filter((r: any) => r.status === 'en_attente').length;
          }
        },
        error: (err) => {
          console.error('Erreur chargement réservations agent:', err);
        }
      });
    }
  }

  /**
   * Retourne le lien de redirection selon le rôle
   */
  getReservationsLink(): string {
    if (this.userRole === 'agent') {
      return '/agent-dashboard';
    } else if (this.userRole === 'admin') {
      return '/admin-dashboard';
    } else {
      return '/pelerin-dashboard';
    }
  }

  /**
   * Ouvre le lien des messages selon le rôle
   */
  openMessages() {
    if (this.userRole === 'agent') {
      this.router.navigate(['/agent-messages']);
    } else if (this.userRole === 'pelerin') {
      this.router.navigate(['/pelerin-messages']);
    } else {
      this.router.navigate(['/messages']);
    }
    this.closeMobileMenu();
    this.closeDropdown();
  }

  /**
   * Ouvre le lien du profil
   */
  openProfile() {
    this.router.navigate(['/profile']);
    this.closeMobileMenu();
    this.closeDropdown();
  }

  /**
   * Ouvre le lien des notifications
   */
  openNotifications() {
    console.log('🔔 Ouverture de la page notifications');
    this.router.navigate(['/notifications']);
    this.closeDropdownAndMenu();
  }

  /**
   * Bascule le menu mobile
   */
  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    if (this.isMobileMenuOpen) {
      this.isDropdownOpen = false;
    }
  }

  /**
   * Ferme le menu mobile
   */
  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  /**
   * Bascule le dropdown utilisateur
   */
  toggleDropdown(event: Event) {
    event.stopPropagation();
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) {
      this.isMobileMenuOpen = false;
    }
  }

  /**
   * Ferme le dropdown
   */
  closeDropdown() {
    this.isDropdownOpen = false;
  }

  /**
   * Ferme le dropdown et le menu mobile
   */
  closeDropdownAndMenu() {
    this.isDropdownOpen = false;
    this.isMobileMenuOpen = false;
  }

  /**
   * Ferme le dropdown lors d'un clic en dehors
   */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    const target = event.target as HTMLElement;
    const dropdownContainer = target.closest('.dropdown-container');
    const userMenuBtn = target.closest('.user-menu-btn');
    
    if (!dropdownContainer && !userMenuBtn && this.isDropdownOpen) {
      this.isDropdownOpen = false;
    }
  }

  /**
   * Gère le scroll pour l'effet de header
   */
  @HostListener('window:scroll')
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  /**
   * Déconnexion
   */
  logout() {
    this.authService.logout();
    this.isLoggedIn = false;
    this.isDropdownOpen = false;
    this.isMobileMenuOpen = false;
    this.unreadCount = 0;
    this.unreadMessagesCount = 0;
    this.reservationsCount = 0;
    this.router.navigate(['/home']);
  }
}