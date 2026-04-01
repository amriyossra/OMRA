// forgot-password.page.ts
import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { PasswordResetService } from '../../services/password-reset.service';
import { ToastController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: false
})
export class ForgotPasswordPage implements OnInit {
  // Propriétés existantes
  email: string = '';
  role: string = 'pelerin';
  newPassword: string = '';
  confirmPassword: string = '';
  
  // États
  isLoading: boolean = false;
  passwordReset: boolean = false;
  emailExists: boolean = false;
  emailChecked: boolean = false;
  isCheckingEmail: boolean = false;
  
  // Validation mot de passe
  passwordsMatch: boolean = true;
  hasMinLength: boolean = false;
  hasUpperCase: boolean = false;
  hasNumber: boolean = false;
  hasSpecialChar: boolean = false;
  passwordStrength: number = 0;
  
  // Visibilité des mots de passe
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private passwordResetService: PasswordResetService,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['role']) {
        this.role = params['role'];
      }
      if (params['email']) {
        this.email = params['email'];
        setTimeout(() => this.checkEmailExists(), 500);
      }
    });
  }

  // Getters pour les validations
  get emailValid(): boolean {
    return this.emailExists && this.emailChecked;
  }

  get emailInvalid(): boolean {
    return this.emailChecked && !this.emailExists && !!this.email;
  }

  selectRole(role: string) {
    this.role = role;
    this.emailChecked = false;
    this.emailExists = false;
  }

  onEmailInput() {
    this.emailChecked = false;
    this.emailExists = false;
  }

  checkEmailExists() {
    if (!this.email || !this.role || this.email.length < 5) {
      return;
    }

    this.isCheckingEmail = true;
    this.emailChecked = false;

    this.passwordResetService.checkEmail(this.email, this.role).subscribe({
      next: (response) => {
        this.emailExists = response.exists;
        this.emailChecked = true;
        this.isCheckingEmail = false;
      },
      error: (error) => {
        console.error('Erreur vérification email:', error);
        this.emailExists = false;
        this.emailChecked = true;
        this.isCheckingEmail = false;
        
        if (error.status !== 404) {
          this.showToast('Erreur lors de la vérification de l\'email', 'danger');
        }
      }
    });
  }

  checkPasswordStrength() {
    const password = this.newPassword || '';
    
    // Vérifier les critères
    this.hasMinLength = password.length >= 6;
    this.hasUpperCase = /[A-Z]/.test(password);
    this.hasNumber = /[0-9]/.test(password);
    this.hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    // Calculer la force (0-4)
    let strength = 0;
    if (this.hasMinLength) strength++;
    if (this.hasUpperCase) strength++;
    if (this.hasNumber) strength++;
    if (this.hasSpecialChar) strength++;
    
    this.passwordStrength = strength;
  }

  getStrengthColor(level?: number): string {
    const colors = {
      1: '#ff4444', // Faible - Rouge
      2: '#ffa444', // Moyen - Orange
      3: '#ffd444', // Bon - Jaune
      4: '#44ff44'  // Fort - Vert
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

  checkPasswords() {
    this.passwordsMatch = this.newPassword === this.confirmPassword;
  }

  togglePasswordVisibility(field: 'new' | 'confirm') {
    if (field === 'new') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  isFormValid(): boolean {
    return !!(this.email && 
             this.role && 
             this.newPassword && 
             this.confirmPassword && 
             this.passwordsMatch && 
             this.emailExists && 
             this.passwordStrength >= 2); // Au moins force moyenne
  }

  async onResetPassword() {
    // Vérifications détaillées
    if (!this.email) {
      await this.showToast('Veuillez saisir votre email', 'warning');
      return;
    }

    if (!this.role) {
      await this.showToast('Veuillez sélectionner votre rôle', 'warning');
      return;
    }

    if (!this.emailExists) {
      await this.showToast('Cet email n\'existe pas pour ce rôle', 'danger');
      return;
    }

    if (!this.newPassword || !this.confirmPassword) {
      await this.showToast('Veuillez saisir et confirmer votre nouveau mot de passe', 'warning');
      return;
    }

    if (this.newPassword.length < 6) {
      await this.showToast('Le mot de passe doit contenir au moins 6 caractères', 'warning');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      await this.showToast('Les mots de passe ne correspondent pas', 'danger');
      return;
    }

    if (this.passwordStrength < 2) {
      await this.showToast('Veuillez choisir un mot de passe plus sécurisé', 'warning');
      return;
    }

    this.isLoading = true;

    // Afficher un loading
    const loading = await this.loadingController.create({
      message: 'Réinitialisation en cours...',
      spinner: 'crescent'
    });
    await loading.present();

    this.passwordResetService.resetPasswordDirect({
      email: this.email,
      password: this.newPassword,
      password_confirmation: this.confirmPassword,
      role: this.role
    }).subscribe({
      next: async (response) => {
        this.isLoading = false;
        await loading.dismiss();
        
        if (response.success) {
          this.passwordReset = true;
          await this.showToast('Mot de passe réinitialisé avec succès !', 'success');
        } else {
          await this.showToast(response.message || 'Erreur lors de la réinitialisation', 'danger');
        }
      },
      error: async (error) => {
        this.isLoading = false;
        await loading.dismiss();
        
        console.error('Erreur réinitialisation:', error);
        const message = error.error?.message || 'Erreur lors de la réinitialisation';
        await this.showToast(message, 'danger');
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login'], { 
      queryParams: { role: this.role }
    });
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      color: color,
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
}