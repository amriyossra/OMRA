import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PackService, PackData } from '../../services/pack';
import { AlertController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.page.html',
  styleUrls: ['./admin-dashboard.page.scss'],
  standalone: false
})
export class AdminDashboardPage implements OnInit {

  user = {
    name: 'Administrateur Omra',
    role: 'Administrateur'
  };

  packs: any[] = [];
  isLoading = false;

  constructor(
    private router: Router,
    private packService: PackService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) {}

  ngOnInit() {
    console.log('Dashboard Admin chargé');
    this.loadPacks();
  }

  loadPacks() {
    this.isLoading = true;
    this.packService.getPacks().subscribe({
      next: (res: any) => {
        this.packs = res.data || res;
        this.isLoading = false;
        console.log('Packs chargés:', this.packs);
      },
      error: async (error: any) => {
        this.isLoading = false;
        console.error('Erreur chargement packs:', error);
        const alert = await this.alertCtrl.create({
          header: 'Erreur',
          message: 'Impossible de charger les packs. Veuillez réessayer.',
          buttons: ['OK']
        });
        await alert.present();
      }
    });
  }

  async ajouterPack() {
    // Formulaire pour ajouter un pack
    const alert = await this.alertCtrl.create({
      header: 'Ajouter un pack',
      inputs: [
        {
          name: 'titre',
          type: 'text',
          placeholder: 'Titre du pack',
          attributes: { required: true }
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Description',
          attributes: { required: true }
        },
        {
          name: 'prix',
          type: 'number',
          placeholder: 'Prix (TND)',
          attributes: { required: true, min: 0 }
        },
        {
          name: 'duree',
          type: 'number',
          placeholder: 'Durée (jours)',
          attributes: { required: true, min: 1 }
        },
        {
          name: 'hotel',
          type: 'text',
          placeholder: 'Hôtel (ex: Standard, Luxe, etc.)',
          value: 'Standard'
        },
        {
          name: 'transport',
          type: 'text',
          placeholder: 'Transport (ex: Inclus, Optionnel)',
          value: 'Inclus'
        },
        {
          name: 'services',
          type: 'textarea',
          placeholder: 'Services inclus (un par ligne)',
          value: 'Assurance\nGuide\nTransport'
        },
        {
          name: 'category',
          type: 'text',
          placeholder: 'Catégorie (eco, confort, premium, ramadan)',
          value: 'standard'
        }
      ],
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Ajouter',
          handler: async (data) => {
            // Validation des données
            if (!data.titre || !data.description || !data.prix || !data.duree) {
              const errorAlert = await this.alertCtrl.create({
                header: 'Erreur',
                message: 'Veuillez remplir tous les champs obligatoires',
                buttons: ['OK']
              });
              await errorAlert.present();
              return false;
            }

            // Créer l'objet pack avec tous les champs requis
            const packData: PackData = {
              titre: data.titre,
              description: data.description,
              prix: Number(data.prix),
              duree: Number(data.duree),
              disponible: true,
              hotel: data.hotel || 'Standard',
              transport: data.transport || 'Inclus',
              services: data.services || '',
              category: data.category || 'standard'
            };

            await this.savePack(packData);
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  async savePack(packData: PackData) {
    const loading = await this.loadingCtrl.create({
      message: 'Ajout du pack en cours...',
      spinner: 'crescent'
    });
    await loading.present();

    this.packService.addPack(packData).subscribe({
      next: async (response: any) => {
        await loading.dismiss();
        console.log('Pack ajouté avec succès:', response);
        
        const successAlert = await this.alertCtrl.create({
          header: 'Succès',
          message: `Le pack "${packData.titre}" a été ajouté avec succès.`,
          buttons: ['OK']
        });
        await successAlert.present();
        
        // Recharger la liste des packs
        this.loadPacks();
      },
      error: async (error: any) => {
        await loading.dismiss();
        console.error('Erreur lors de l\'ajout du pack:', error);
        
        let errorMessage = 'Une erreur est survenue lors de l\'ajout du pack.';
        if (error.status === 401) {
          errorMessage = 'Session expirée. Veuillez vous reconnecter.';
          this.router.navigate(['/login']);
        } else if (error.status === 422) {
          errorMessage = 'Données invalides. Vérifiez les informations saisies.';
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }
        
        const errorAlert = await this.alertCtrl.create({
          header: 'Erreur',
          message: errorMessage,
          buttons: ['OK']
        });
        await errorAlert.present();
      }
    });
  }

  async modifierPack(pack: any) {
    const alert = await this.alertCtrl.create({
      header: 'Modifier le pack',
      inputs: [
        {
          name: 'titre',
          type: 'text',
          placeholder: 'Titre du pack',
          value: pack.titre,
          attributes: { required: true }
        },
        {
          name: 'description',
          type: 'textarea',
          placeholder: 'Description',
          value: pack.description,
          attributes: { required: true }
        },
        {
          name: 'prix',
          type: 'number',
          placeholder: 'Prix (TND)',
          value: pack.prix,
          attributes: { required: true, min: 0 }
        },
        {
          name: 'duree',
          type: 'number',
          placeholder: 'Durée (jours)',
          value: pack.duree,
          attributes: { required: true, min: 1 }
        },
        {
          name: 'disponible',
          type: 'checkbox',
          label: 'Disponible',
          value: pack.disponible,
          checked: pack.disponible
        },
        {
          name: 'hotel',
          type: 'text',
          placeholder: 'Hôtel',
          value: pack.hotel || 'Standard'
        },
        {
          name: 'transport',
          type: 'text',
          placeholder: 'Transport',
          value: pack.transport || 'Inclus'
        },
        {
          name: 'services',
          type: 'textarea',
          placeholder: 'Services inclus',
          value: pack.services || ''
        },
        {
          name: 'category',
          type: 'text',
          placeholder: 'Catégorie',
          value: pack.category || 'standard'
        }
      ],
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Modifier',
          handler: async (data) => {
            if (!data.titre || !data.description || !data.prix || !data.duree) {
              const errorAlert = await this.alertCtrl.create({
                header: 'Erreur',
                message: 'Veuillez remplir tous les champs obligatoires',
                buttons: ['OK']
              });
              await errorAlert.present();
              return false;
            }

            const packData: Partial<PackData> = {
              titre: data.titre,
              description: data.description,
              prix: Number(data.prix),
              duree: Number(data.duree),
              disponible: data.disponible === true || data.disponible === 'true',
              hotel: data.hotel || 'Standard',
              transport: data.transport || 'Inclus',
              services: data.services || '',
              category: data.category || 'standard'
            };

            await this.updatePack(pack.id, packData);
            return true;
          }
        }
      ]
    });

    await alert.present();
  }

  async updatePack(id: number, packData: Partial<PackData>) {
    const loading = await this.loadingCtrl.create({
      message: 'Mise à jour du pack...',
      spinner: 'crescent'
    });
    await loading.present();

    this.packService.updatePack(id, packData).subscribe({
      next: async (response: any) => {
        await loading.dismiss();
        console.log('Pack modifié avec succès:', response);
        
        const successAlert = await this.alertCtrl.create({
          header: 'Succès',
          message: `Le pack a été modifié avec succès.`,
          buttons: ['OK']
        });
        await successAlert.present();
        
        this.loadPacks();
      },
      error: async (error: any) => {
        await loading.dismiss();
        console.error('Erreur lors de la modification:', error);
        
        const errorAlert = await this.alertCtrl.create({
          header: 'Erreur',
          message: 'Une erreur est survenue lors de la modification.',
          buttons: ['OK']
        });
        await errorAlert.present();
      }
    });
  }

  async supprimerPack(packId: number, packTitre: string) {
    const confirmAlert = await this.alertCtrl.create({
      header: 'Confirmation',
      message: `Êtes-vous sûr de vouloir supprimer le pack "${packTitre}" ?`,
      buttons: [
        {
          text: 'Annuler',
          role: 'cancel'
        },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: async () => {
            await this.deletePack(packId);
          }
        }
      ]
    });

    await confirmAlert.present();
  }

  async deletePack(id: number) {
    const loading = await this.loadingCtrl.create({
      message: 'Suppression du pack...',
      spinner: 'crescent'
    });
    await loading.present();

    this.packService.deletePack(id).subscribe({
      next: async (response: any) => {
        await loading.dismiss();
        console.log('Pack supprimé avec succès:', response);
        
        const successAlert = await this.alertCtrl.create({
          header: 'Succès',
          message: 'Le pack a été supprimé avec succès.',
          buttons: ['OK']
        });
        await successAlert.present();
        
        this.loadPacks();
      },
      error: async (error: any) => {
        await loading.dismiss();
        console.error('Erreur lors de la suppression:', error);
        
        const errorAlert = await this.alertCtrl.create({
          header: 'Erreur',
          message: 'Une erreur est survenue lors de la suppression.',
          buttons: ['OK']
        });
        await errorAlert.present();
      }
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}