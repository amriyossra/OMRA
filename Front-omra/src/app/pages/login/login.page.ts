// src/app/pages/login/login.page.ts

import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth';
import { ToastController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage implements OnInit {
  email: string = '';
  password: string = '';
  role: string = 'pelerin';
  isLoading: boolean = false;
  showPassword: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  ngOnInit() {
    // Récupérer l'email et le rôle depuis les paramètres d'URL (après inscription)
    this.route.queryParams.subscribe(params => {
      if (params['email']) {
        this.email = params['email'];
        console.log('📧 Email pré-rempli depuis l\'inscription:', this.email);
      }
      if (params['role']) {
        this.role = params['role'];
        console.log('👤 Rôle pré-rempli:', this.role);
      }
    });
  }

  // ========== MÉTHODE LOGIN COMPLÈTE ==========
  async login() {
    // Validation des champs
    if (!this.email || !this.password) {
      await this.showError('Veuillez remplir tous les champs');
      return;
    }

    if (!this.isValidEmail(this.email)) {
      await this.showError('Veuillez entrer un email valide');
      return;
    }

    this.isLoading = true;

    // Afficher loading
    const loading = await this.loadingController.create({
      message: 'Connexion en cours...',
      spinner: 'crescent',
      duration: 10000
    });
    await loading.present();

    console.log('🔐 Tentative de connexion:', {
      email: this.email,
      role: this.role,
      passwordLength: this.password.length
    });

    this.authService.login(this.email, this.password, this.role).subscribe({
      next: async (res) => {
        this.isLoading = false;
        await loading.dismiss();

        console.log('✅ Connexion réussie !');
        console.log('📦 Réponse complète:', res);
        console.log('📦 Token reçu:', res.token ? res.token.substring(0, 30) + '...' : 'NON');
        console.log('📦 Rôle dans response.role:', res.role);
        console.log('📦 Rôle dans response.user.role:', res.user?.role);
        console.log('📦 User complet:', res.user);

        // ========== VÉRIFICATIONS CRITIQUES ==========

        // 1. Vérifier que le token existe
        if (!res.token) {
          console.error('❌ ERREUR: Pas de token dans la réponse!');
          await this.showError('Erreur: Token non reçu');
          return;
        }

        // 2. Déterminer le rôle correct
        const userRole = res.role || res.user?.role;
        if (!userRole) {
          console.error('❌ ERREUR: Pas de rôle dans la réponse!');
          await this.showError('Erreur: Rôle non reçu');
          return;
        }

        console.log('🎭 Rôle déterminé:', userRole);

        // ========== STOCKAGE MANUEL POUR ÊTRE SÛR ==========

        // Stocker le token
        localStorage.setItem('token', res.token);

        // Stocker le rôle (IMPORTANT: utiliser userRole pas res.role directement)
        localStorage.setItem('role', userRole);

        // Stocker l'utilisateur complet
        if (res.user) {
          localStorage.setItem('user', JSON.stringify(res.user));
          localStorage.setItem('userId', res.user.id.toString());
        } else {
          // Si pas d'utilisateur, créer un objet simple
          const userSimple = {
            id: res.user_id || Date.now(),
            email: this.email,
            role: userRole,
            prenom: res.prenom || '',
            nom: res.nom || ''
          };
          localStorage.setItem('user', JSON.stringify(userSimple));
          localStorage.setItem('userId', userSimple.id.toString());
        }

        // ========== VÉRIFICATION POST-STOCKAGE ==========
        console.log('💾 Vérification localStorage après stockage:');
        console.log('   - token:', localStorage.getItem('token') ? '✅ Présent' : '❌ Absent');
        console.log('   - role:', localStorage.getItem('role'));
        console.log('   - userId:', localStorage.getItem('userId'));
        console.log('   - user:', localStorage.getItem('user') ? '✅ Présent' : '❌ Absent');

        // Afficher message de bienvenue
        const nom = res.user?.prenom || res.user?.nom || this.email.split('@')[0];
        await this.showWelcomeMessage(nom, userRole);

        // ========== REDIRECTION SELON LE RÔLE ==========
        console.log('🚀 Redirection pour rôle:', userRole);

        setTimeout(() => {
          switch(userRole) {
            case 'pelerin':
              console.log('👉 Redirection vers /home');
              this.router.navigateByUrl('/home', { replaceUrl: true });
              break;
            case 'agent':
              console.log('👉 Redirection vers /agent-dashboard');
              this.router.navigateByUrl('/agent-dashboard', { replaceUrl: true });
              break;
            case 'admin':
              console.log('👉 Redirection vers /admin-dashboard');
              this.router.navigateByUrl('/admin-dashboard', { replaceUrl: true });
              break;
            default:
              console.log('👉 Redirection vers /home (rôle inconnu)');
              this.router.navigateByUrl('/home', { replaceUrl: true });
          }
        }, 500);
      },
      error: async (err) => {
        this.isLoading = false;
        await loading.dismiss();

        console.error('❌ ERREUR CONNEXION DÉTAILLÉE:');
        console.error('   - Status:', err.status);
        console.error('   - Message:', err.message);
        console.error('   - Error object:', err.error);
        console.error('   - Full error:', err);

        let errorMessage = 'Erreur de connexion';

        if (err.error) {
          if (err.error.message) {
            errorMessage = err.error.message;
          }
          if (err.error.errors) {
            const validationErrors = Object.values(err.error.errors).flat();
            errorMessage = validationErrors.join('\n');
          }
          if (err.status === 401) {
            errorMessage = 'Email ou mot de passe incorrect';
          } else if (err.status === 403) {
            errorMessage = err.error.message || 'Votre compte n\'a pas encore été vérifié';
          } else if (err.status === 422) {
            errorMessage = 'Données invalides. Vérifiez votre email et mot de passe.';
          } else if (err.status === 0) {
            errorMessage = 'Impossible de se connecter au serveur. Vérifiez que Laravel est démarré.';
          }
        }

        await this.showError(errorMessage);
      }
    });
  }

  // ========== MÉTHODES UTILITAIRES ==========

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    return emailRegex.test(email);
  }

  async showWelcomeMessage(name: string, role: string) {
    let welcomeMessage = '';
    if (role === 'pelerin') {
      welcomeMessage = `Bienvenue ${name} ! Prêt pour votre voyage spirituel ?`;
    } else if (role === 'agent') {
      welcomeMessage = `Bonjour ${name} ! Bienvenue sur votre espace agent.`;
    } else if (role === 'admin') {
      welcomeMessage = `Bonjour ${name} ! Bienvenue sur votre espace administrateur.`;
    } else {
      welcomeMessage = `Bienvenue ${name} !`;
    }

    const toast = await this.toastController.create({
      message: welcomeMessage,
      duration: 3000,
      color: 'success',
      position: 'top',
      buttons: [
        {
          text: 'OK',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }

  async showError(message: string) {
    console.log('❌ Affichage erreur:', message);
    const toast = await this.toastController.create({
      message: message,
      duration: 4000,
      color: 'danger',
      position: 'top'
    });
    await toast.present();
  }

  // ========== MÉTHODES UI ==========

  selectRole(role: string) {
    this.role = role;
    console.log('👤 Rôle sélectionné:', role);
  }

  goToForgotPassword() {
    this.router.navigate(['/forgot-password'], {
      queryParams: { role: this.role, email: this.email }
    });
  }

  goToRegister() {
    this.router.navigate(['/register'], {
      queryParams: { role: this.role }
    });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  getRoleIcon(): string {
    switch (this.role) {
      case 'pelerin': return 'person';
      case 'agent': return 'briefcase';
      case 'admin': return 'shield';
      default: return 'person';
    }
  }
}
