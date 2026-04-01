// register.page.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth';
import { Router } from '@angular/router';
import { ToastController, LoadingController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false
})
export class RegisterPage implements OnInit {
  role: string = 'pelerin';

  userData: any = {
    civilite: 'Monsieur',
    prenom: '',
    nom: '',
    email: '',
    email_confirmation: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: 'Tunisie',
    code_postal: '',
    region: '',
    password: '',
    password_confirmation: '',
    role: 'pelerin',
    access_code: '',
    agence: ''
  };

  isLoading: boolean = false;
  
  // Validation mot de passe
  passwordStrength: number = 0;
  passwordError: string = '';
  
  // Critères mot de passe
  hasMinLength: boolean = false;
  hasUpperCase: boolean = false;
  hasLowerCase: boolean = false;
  hasNumber: boolean = false;
  hasSpecialChar: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private alertController: AlertController 
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['role']) {
        this.role = params['role'];
        this.userData.role = params['role'];
      }
    });
  }

  // ========== MÉTHODES POUR LES TEXTES DYNAMIQUES ==========
  
  getRoleIcon(): string {
    switch(this.role) {
      case 'pelerin': return 'person-circle';
      case 'agent': return 'briefcase';
      case 'admin': return 'shield-checkmark';
      default: return 'person-circle';
    }
  }

  getTitle(): string {
    switch(this.role) {
      case 'pelerin': return 'Créer un compte Pèlerin';
      case 'agent': return 'Créer un compte Agent';
      case 'admin': return 'Créer un compte Administrateur';
      default: return 'Créer un compte';
    }
  }

  getSubtitle(): string {
    switch(this.role) {
      case 'pelerin': return 'Remplissez le formulaire pour réserver votre voyage Omra';
      case 'agent': return 'Remplissez le formulaire pour gérer vos voyages Omra';
      case 'admin': return 'Remplissez le formulaire pour administrer la plateforme';
      default: return '';
    }
  }

  getRoleLabel(): string {
    switch(this.role) {
      case 'pelerin': return 'PÈLERIN';
      case 'agent': return 'AGENT';
      case 'admin': return 'ADMINISTRATEUR';
      default: return '';
    }
  }

  getPasswordTitle(): string {
    switch(this.role) {
      case 'pelerin': return 'Mot de passe';
      case 'agent': return 'Mot de passe sécurisé';
      case 'admin': return 'Mot de passe administrateur';
      default: return 'Mot de passe';
    }
  }

  getPasswordPlaceholder(): string {
    switch(this.role) {
      case 'pelerin': return 'Minimum 8 caractères';
      case 'agent': return 'Minimum 12 caractères';
      case 'admin': return 'Minimum 12 caractères';
      default: return 'Mot de passe';
    }
  }

  getPasswordMinLength(): number {
    switch(this.role) {
      case 'pelerin': return 8;
      case 'agent': return 12;
      case 'admin': return 12;
      default: return 8;
    }
  }

  getButtonText(): string {
    switch(this.role) {
      case 'pelerin': return 'Créer mon compte Pèlerin';
      case 'agent': return 'Créer mon compte Agent';
      case 'admin': return 'Créer mon compte Administrateur';
      default: return 'Créer mon compte';
    }
  }

  // ========== VALIDATION MOT DE PASSE ==========
  
  checkPasswordStrength() {
    const password = this.userData.password || '';
    
    this.hasMinLength = password.length >= this.getPasswordMinLength();
    this.hasUpperCase = /[A-Z]/.test(password);
    this.hasLowerCase = /[a-z]/.test(password);
    this.hasNumber = /[0-9]/.test(password);
    this.hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    let strength = 0;
    if (this.hasMinLength) strength++;
    if (this.hasUpperCase && this.hasLowerCase) strength++;
    if (this.hasNumber) strength++;
    if (this.hasSpecialChar) strength++;
    
    this.passwordStrength = strength;
    
    if (this.userData.password && strength < 2) {
      this.passwordError = 'Mot de passe trop faible';
    } else {
      this.passwordError = '';
    }
  }

  getStrengthColor(level?: number): string {
    const colors = {
      1: '#ff4444',
      2: '#ffa444',
      3: '#ffd444',
      4: '#44ff44'
    };
    
    if (level) {
      return this.passwordStrength >= level ? colors[level as keyof typeof colors] : '#e0e0e0';
    }
    
    switch(this.passwordStrength) {
      case 1: return colors[1];
      case 2: return colors[2];
      case 3: return colors[3];
      case 4: return colors[4];
      default: return '#666';
    }
  }

  getStrengthText(): string {
    switch(this.passwordStrength) {
      case 0: return 'Très faible';
      case 1: return 'Faible';
      case 2: return 'Moyen';
      case 3: return 'Bon';
      case 4: return 'Fort';
      default: return '';
    }
  }

  // ========== VALIDATION FORMULAIRE ==========
  
  isFormValid(): boolean {
    // Vérifier les champs communs
    if (!this.userData.prenom || !this.userData.nom || !this.userData.email || !this.userData.telephone) {
      return false;
    }
    
    // Vérifier email
    if (this.userData.email !== this.userData.email_confirmation) {
      return false;
    }
    
    // Vérifier mot de passe
    if (!this.userData.password || !this.userData.password_confirmation) {
      return false;
    }
    
    if (this.userData.password !== this.userData.password_confirmation) {
      return false;
    }
    
    if (this.userData.password.length < this.getPasswordMinLength()) {
      return false;
    }
    
    // Vérifications spécifiques par rôle
    switch(this.role) {
      case 'pelerin':
        return !!(this.userData.civilite && this.userData.adresse && this.userData.ville && this.userData.pays);
        
      case 'agent':
        return !!(this.userData.access_code && this.userData.agence);
        
      case 'admin':
        return !!this.userData.access_code;
        
      default:
        return false;
    }
  }

  // ========== MÉTHODE REGISTER MODIFIÉE ==========
 
async register() {
  // Validation email
  if (this.userData.email !== this.userData.email_confirmation) {
    await this.showError('Les emails ne correspondent pas');
    return;
  }

  // Validation mot de passe
  if (this.userData.password !== this.userData.password_confirmation) {
    await this.showError('Les mots de passe ne correspondent pas');
    return;
  }

  // Validation longueur mot de passe
  if (this.userData.password.length < this.getPasswordMinLength()) {
    await this.showError(`Le mot de passe doit contenir au moins ${this.getPasswordMinLength()} caractères`);
    return;
  }

  // Validation code d'accès pour agent/admin
  if ((this.role === 'agent' || this.role === 'admin') && !this.userData.access_code) {
    await this.showError('Le code d\'accès est requis');
    return;
  }

  // Validation pour agent: agence requise
  if (this.role === 'agent' && !this.userData.agence) {
    await this.showError('Le nom de l\'agence est requis');
    return;
  }

  // Validation pour pèlerin: adresse et ville requises
  if (this.role === 'pelerin') {
    if (!this.userData.adresse) {
      await this.showError('L\'adresse est requise');
      return;
    }
    if (!this.userData.ville) {
      await this.showError('La ville est requise');
      return;
    }
  }

  this.isLoading = true;

  const loading = await this.loadingController.create({
    message: 'Création du compte en cours...',
    spinner: 'crescent'
  });
  await loading.present();

  // ========== CONSTRUIRE L'OBJET POUR LE BACKEND ==========
  const registerData: any = {
    role: this.role,
    prenom: this.userData.prenom,
    nom: this.userData.nom,
    email: this.userData.email,
    telephone: this.userData.telephone,
    password: this.userData.password,
    password_confirmation: this.userData.password_confirmation, // Laravel utilise 'confirmed' rule
  };

  // Ajouter civilite pour tous les rôles
  if (this.userData.civilite) {
    registerData.civilite = this.userData.civilite;
  }

  // Champs spécifiques selon le rôle
  switch (this.role) {
    case 'pelerin':
      registerData.adresse = this.userData.adresse;
      registerData.ville = this.userData.ville;
      registerData.pays = this.userData.pays;
      if (this.userData.code_postal) registerData.code_postal = this.userData.code_postal;
      break;
      
    case 'agent':
      // IMPORTANT: Utiliser nom_agence pour le backend
      registerData.nom_agence = this.userData.agence;
      registerData.access_code = this.userData.access_code;
      break;
      
    case 'admin':
      registerData.access_code = this.userData.access_code;
      break;
  }

  console.log('📤 Données envoyées au backend:', JSON.stringify(registerData, null, 2));

  this.authService.register(registerData).subscribe({
    next: async (res) => {
      this.isLoading = false;
      await loading.dismiss();
      
      console.log('✅ Inscription réussie!', res);
      
      const toast = await this.toastController.create({
        message: 'Inscription réussie ! Veuillez vous connecter.',
        duration: 3000,
        color: 'success',
        position: 'top'
      });
      await toast.present();
      
      setTimeout(() => {
        this.router.navigate(['/login'], { 
          queryParams: { 
            role: this.role,
            email: this.userData.email
          }
        });
      }, 2000);
    },
    error: async (err) => {
      this.isLoading = false;
      await loading.dismiss();
      
      console.error('❌ ERREUR COMPLÈTE:', err);
      console.error('❌ Status:', err.status);
      console.error('❌ Error response:', err.error);
      
      let errorMessage = 'Erreur lors de l\'inscription';
      
      if (err.error) {
        if (err.error.message) {
          errorMessage = err.error.message;
        }
        if (err.error.errors) {
          const errors = err.error.errors;
          for (const key in errors) {
            if (errors[key] && errors[key][0]) {
              errorMessage = errors[key][0];
              break;
            }
          }
        }
      }
      
      const alert = await this.alertController.create({
        header: 'Erreur d\'inscription',
        message: errorMessage,
        buttons: ['OK']
      });
      await alert.present();
    }
  });
}

  // ========== MÉTHODES UTILITAIRES ==========
  
  async showError(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 4000,
      color: 'danger',
      position: 'top'
    });
    await toast.present();
  }

  async showSuccessToast(message: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      color: 'success',
      position: 'top'
    });
    await toast.present();
  }

  // ========== NAVIGATION ==========
  
  goToLogin() {
    this.router.navigate(['/login'], { 
      queryParams: { role: this.role }
    });
  }
}