import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';

const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  // ========== PAGES PUBLIQUES ==========
  { 
    path: 'home', 
    loadChildren: () => import('./pages/home/home.module').then(m => m.HomePageModule) 
  },
  { 
    path: 'about', 
    loadChildren: () => import('./pages/about/about.module').then(m => m.AboutPageModule) 
  },
  { 
    path: 'blog', 
    loadChildren: () => import('./pages/blog/blog.module').then(m => m.BlogPageModule) 
  },
  { 
    path: 'contact', 
    loadChildren: () => import('./pages/contact/contact.module').then(m => m.ContactPageModule) 
  },

  // ========== AUTHENTIFICATION ==========
  { 
    path: 'login', 
    loadChildren: () => import('./pages/login/login.module').then(m => m.LoginPageModule) 
  },
  { 
    path: 'register', 
    loadChildren: () => import('./pages/register/register.module').then(m => m.RegisterPageModule) 
  },
  { 
    path: 'forgot-password', 
    loadChildren: () => import('./pages/forgot-password/forgot-password.module').then(m => m.ForgotPasswordPageModule) 
  },

  // ========== OMR PERSONNALISÉE ==========
  { 
    path: 'omra-personnalise', 
    loadChildren: () => import('./pages/omra-personnalise/omra-personnalise.module').then(m => m.OmraPersonnalisePageModule) 
  },

  // ========== RÉSERVATION ==========
  { 
    path: 'reservation/:id', 
    loadChildren: () => import('./pages/reservation/reservation.module').then(m => m.ReservationPageModule) 
  },

  // ========== ESPACES PRIVÉS AVEC GUARDS ==========
  // Dashboard Pèlerin (protégé)
  { 
    path: 'pelerin-dashboard', 
    loadChildren: () => import('./pages/pelerin-dashboard/pelerin-dashboard.module').then(m => m.PelerinDashboardPageModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['pelerin'] }
  },
  
  // Dashboard Agent (protégé)
  { 
    path: 'agent-dashboard', 
    loadChildren: () => import('./pages/agent-dashboard/agent-dashboard.module').then(m => m.AgentDashboardPageModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['agent'] }
  },
  
  // Dashboard Admin (protégé)
  { 
    path: 'admin-dashboard', 
    loadChildren: () => import('./pages/admin-dashboard/admin-dashboard.module').then(m => m.AdminDashboardPageModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['admin'] }
  },
  
  // Profile (protégé pour tous les rôles)
  { 
    path: 'profile', 
    loadChildren: () => import('./pages/profile/profile.module').then(m => m.ProfilePageModule),
    canActivate: [AuthGuard]
  },

  // ========== MESSAGES (protégés) ==========
  { 
    path: 'agent-messages', 
    loadChildren: () => import('./pages/agent-messages/agent-messages.module').then(m => m.AgentMessagesPageModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['agent', 'admin'] }
  },
  { 
    path: 'pelerin-messages', 
    loadChildren: () => import('./pages/pelerin-messages/pelerin-messages.module').then(m => m.PelerinMessagesPageModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['pelerin'] }
  },

  // ========== NOTIFICATIONS (protégé) ==========
  { 
    path: 'notifications', 
    loadChildren: () => import('./pages/notifications/notifications.module').then(m => m.NotificationsPageModule),
    canActivate: [AuthGuard]
  },

  // ========== PAGES LÉGALES ==========
  { 
    path: 'mentions-legales', 
    loadChildren: () => import('./pages/mentions-legales/mentions-legales.module').then(m => m.MentionsLegalesPageModule) 
  },
  { 
    path: 'politique-confidentialite', 
    loadChildren: () => import('./pages/politique-confidentialite/politique-confidentialite.module').then(m => m.PolitiqueConfidentialitePageModule) 
  },
  { 
    path: 'cgv', 
    loadChildren: () => import('./pages/cgv/cgv.module').then(m => m.CgvPageModule) 
  },

  // ========== FALLBACK - TOUJOURS EN DERNIER ==========
  { path: '**', redirectTo: 'home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { 
    preloadingStrategy: PreloadAllModules,
    useHash: false,
    scrollPositionRestoration: 'enabled'
  })],
  exports: [RouterModule]
})
export class AppRoutingModule {}