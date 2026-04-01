import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { AuthService } from '../../services/auth';

interface User {
  id?: number;
  civilite: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  adresse: string;
  ville: string;
  pays: string;
  code_postal?: string;
  nationalite?: string;
  role: string;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false
})
export class ProfilePage implements OnInit {
  isEditing: boolean = false;
  user: User = {
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: 'Tunisie',
    code_postal: '',
    nationalite: 'Tunisienne',
    role: 'pèlerin'
  };

  constructor(
    private router: Router,
    private alertCtrl: AlertController,
    private authService: AuthService,
    private loadingCtrl: LoadingController,
  ) {}

  ngOnInit() {
    this.loadUserData();
  }

  // Convertir les valeurs longues en valeurs courtes pour le formulaire
  convertCiviliteToShort(civilite: string): string {
    const mapping: {[key: string]: string} = {
      'Monsieur': 'M.',
      'Madame': 'Mme',
      'Mademoiselle': 'Mlle'
    };
    return mapping[civilite] || civilite;
  }

  // Afficher la civilité en version longue
  getCiviliteDisplay(civilite: string): string {
    const mapping: {[key: string]: string} = {
      'M.': 'Monsieur',
      'Mme': 'Madame',
      'Mlle': 'Mademoiselle'
    };
    return mapping[civilite] || civilite || 'Non renseigné';
  }

  loadUserData() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const parsed = JSON.parse(userStr);
        this.user = {
          id: parsed.id,
          civilite: this.convertCiviliteToShort(parsed.civilite || ''),
          prenom: parsed.prenom || '',
          nom: parsed.nom || '',
          email: parsed.email || '',
          telephone: parsed.telephone || '',
          adresse: parsed.adresse || '',
          ville: parsed.ville || '',
          pays: parsed.pays || 'Tunisie',
          code_postal: parsed.code_postal || '',
          nationalite: parsed.nationalite || 'Tunisienne',
          role: parsed.role || 'pèlerin'
        };
      } catch (e) {
        console.warn('Erreur parsing user', e);
      }
    }
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    return emailRegex.test(email);
  }

  enableEdit() {
    this.isEditing = true;
  }

  cancelEdit() {
    this.isEditing = false;
    this.loadUserData();
  }

  async updateProfile() {
    // Validation des champs obligatoires
    if (!this.user.prenom?.trim() || !this.user.nom?.trim() || !this.user.email?.trim()) {
      const alert = await this.alertCtrl.create({
        header: 'Champs manquants',
        message: 'Veuillez remplir tous les champs obligatoires (Prénom, Nom, Email).',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    if (!this.isValidEmail(this.user.email)) {
      const alert = await this.alertCtrl.create({
        header: 'Email invalide',
        message: 'Veuillez saisir une adresse email valide.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Mise à jour en cours...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      // Préparer les données à envoyer
      const updateData = {
        civilite: this.user.civilite,
        prenom: this.user.prenom,
        nom: this.user.nom,
        email: this.user.email,
        telephone: this.user.telephone,
        adresse: this.user.adresse,
        ville: this.user.ville,
        pays: this.user.pays,
        code_postal: this.user.code_postal,
        nationalite: this.user.nationalite
      };

      const response = await this.authService.updateUser(updateData).toPromise();
      await loading.dismiss();

      if (response && response.success) {
        // Mettre à jour le localStorage
        const updatedUser = {
          ...response.user,
          civilite: this.convertCiviliteToShort(response.user.civilite)
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        this.isEditing = false;
        this.loadUserData();

        const alert = await this.alertCtrl.create({
          header: '✅ Succès',
          message: 'Votre profil a été mis à jour avec succès.',
          buttons: [{
            text: 'OK',
            handler: () => {
              this.router.navigate(['/pelerin-dashboard']);
            }
          }]
        });
        await alert.present();
      } else {
        throw new Error(response?.message || 'Erreur lors de la mise à jour');
      }
    } catch (error: any) {
      await loading.dismiss();
      let errorMessage = 'Une erreur est survenue lors de la mise à jour.';
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      const alert = await this.alertCtrl.create({
        header: '❌ Erreur',
        message: errorMessage,
        buttons: ['OK']
      });
      await alert.present();
    }
  }

  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Déconnexion',
      message: 'Êtes-vous sûr de vouloir vous déconnecter ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Se déconnecter',
          handler: () => {
            localStorage.clear();
            this.router.navigate(['/home']).then(() => {
              window.location.reload();
            });
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteAccount() {
    const alert = await this.alertCtrl.create({
      header: '⚠️ Suppression de compte',
      message: 'Cette action est irréversible. Voulez-vous vraiment supprimer votre compte ? Toutes vos données (réservations, avis, demandes) seront définitivement effacées.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          cssClass: 'delete-btn',
          handler: async () => {
            const loading = await this.loadingCtrl.create({
              message: 'Suppression en cours...',
              spinner: 'crescent'
            });
            await loading.present();

            try {
              const response = await this.authService.deleteAccount().toPromise();
              await loading.dismiss();

              if (response && response.success) {
                localStorage.clear();
                this.router.navigate(['/home']);

                const successAlert = await this.alertCtrl.create({
                  header: 'Compte supprimé',
                  message: response.message || 'Votre compte a été supprimé avec succès.',
                  buttons: ['OK']
                });
                await successAlert.present();
              } else {
                throw new Error(response?.message || 'Erreur lors de la suppression');
              }
            } catch (error: any) {
              await loading.dismiss();
              let errorMessage = 'Une erreur est survenue.';
              if (error.error?.message) {
                errorMessage = error.error.message;
              } else if (error.message) {
                errorMessage = error.message;
              }
              const errorAlert = await this.alertCtrl.create({
                header: 'Erreur',
                message: errorMessage,
                buttons: ['OK']
              });
              await errorAlert.present();
            }
          }
        }
      ]
    });
    await alert.present();
  }
}