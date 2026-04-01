import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { PackService } from '../../services/pack';
import { DemandePersonnaliseeService, DemandePersonnaliseeData } from '../../services/demande-personnalisee';
import { DocumentService } from '../../services/document';

interface UploadedFile {
  file: File;
  type: string;
  progress: number;
  uploaded: boolean;
  error?: string;
  documentId?: number;
}

@Component({
  selector: 'app-reservation',
  templateUrl: './reservation.page.html',
  styleUrls: ['./reservation.page.scss'],
  standalone: false
})
export class ReservationPage implements OnInit {
  selectedPack: any = null;
  loading: boolean = true;
  error: string = '';
  packId: number = 0;
  reservationForm: FormGroup;
  today: string = new Date().toISOString().split('T')[0];
  dateRetour: string = '';

  uploadedFiles: { [key: string]: UploadedFile } = {};
  uploadProgress: { [key: string]: number } = {};
  uploadErrors: { [key: string]: string } = {};
  currentDemandeId: number | null = null;

  typeChambreOptions = [
    { value: 'quadruple', label: 'Chambre Quadruple', multiplicateur: 0.8 },
    { value: 'triple', label: 'Chambre Triple', multiplicateur: 0.9 },
    { value: 'double', label: 'Chambre Double', multiplicateur: 1.0 },
    { value: 'simple', label: 'Chambre Individuelle', multiplicateur: 1.2 }
  ];

  regimeOptions = [
    { value: 'normal', label: 'Standard' },
    { value: 'vegetarien', label: 'Végétarien' },
    { value: 'sans_gluten', label: 'Sans gluten' },
    { value: 'diabetique', label: 'Diabétique' },
    { value: 'autre', label: 'Autre' }
  ];

  nationalites = ['Tunisienne', 'Française', 'Algérienne', 'Marocaine', 'Libyenne', 'Autre'];
  villesDepart = ['Tunis', 'Sfax', 'Sousse', 'Monastir', 'Jerba', 'Bizerte', 'Gabès', 'Gafsa', 'Kairouan'];

  documentsRequired = [
    { type: 'passeport', label: 'Passeport', required: true, accept: '.pdf,.jpg,.jpeg,.png', maxSize: 5 * 1024 * 1024 },
    { type: 'visa', label: 'Visa', required: true, accept: '.pdf,.jpg,.jpeg,.png', maxSize: 5 * 1024 * 1024 },
    { type: 'photo', label: "Photo d'identité", required: true, accept: '.jpg,.jpeg,.png', maxSize: 2 * 1024 * 1024 }
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private packService: PackService,
    private demandeService: DemandePersonnaliseeService,
    private documentService: DocumentService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) {
    this.reservationForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
      date_naissance: ['', Validators.required],
      lieu_naissance: ['', Validators.required],
      nationalite: ['', Validators.required],
      passeport_numero: ['', Validators.required],
      passeport_expiration: ['', Validators.required],
      adresse: ['', Validators.required],
      code_postal: ['', [Validators.required, Validators.pattern('^[0-9]{4}$')]],
      ville: ['', Validators.required],
      pays: ['Tunisie', Validators.required],
      nombre_personnes: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
      nombre_chambres: [1, [Validators.required, Validators.min(1)]],
      type_chambre: ['double', Validators.required],
      date_depart: ['', Validators.required],
      date_retour: [{ value: '', disabled: true }],
      ville_depart: ['', Validators.required],
      assurance: [false],
      visa: [false],
      transport_local: [true],
      guide_prive: [false],
      hotel_makkah: ['standard'],
      hotel_medina: ['standard'],
      repas: [false],
      zamzam: [false],
      regime_alimentaire: ['normal'],
      regime_alimentaire_autre: [''],
      probleme_sante: [false],
      informations_medicales: [''],
      notes_pelerin: ['']
    });

    this.reservationForm.get('regime_alimentaire')?.valueChanges.subscribe(value => {
      const autreField = this.reservationForm.get('regime_alimentaire_autre');
      if (value === 'autre') {
        autreField?.setValidators([Validators.required]);
      } else {
        autreField?.clearValidators();
      }
      autreField?.updateValueAndValidity();
    });

    this.reservationForm.get('date_depart')?.valueChanges.subscribe(date => {
      if (date && this.selectedPack) {
        this.calculerDateRetour(date);
      }
    });

    this.reservationForm.get('nombre_personnes')?.valueChanges.subscribe(nb => {
      this.onNombrePersonnesChange();
    });
  }

  ngOnInit() {
    this.packId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.packId) {
      this.loadPack();
      this.prefillUserData();
    } else {
      this.error = 'Pack non trouvé';
      this.loading = false;
    }
  }

  loadPack() {
    this.loading = true;
    this.error = '';

    const token = localStorage.getItem('token');
    if (!token) {
      this.error = 'Vous devez être connecté pour effectuer une réservation';
      this.loading = false;
      this.redirectToLogin();
      return;
    }

    this.packService.getPublicPacks().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.selectedPack = response.data.find((p: any) => p.id === this.packId);
          if (!this.selectedPack) {
            this.error = 'Pack non trouvé';
          } else if (!this.selectedPack.disponible) {
            this.error = 'Ce pack n\'est plus disponible';
          }
        } else {
          this.error = 'Erreur lors du chargement du pack';
        }
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Erreur chargement pack:', error);
        this.loadDemoPack();
        this.loading = false;
      }
    });
  }

  private loadDemoPack() {
    const demosPacks = [
      { id: 1, titre: 'Pack Économique', type: 'économique', prix: 3900, duree: 11, description: 'Pack économique', hotel: 'Hôtel 3*', transport: 'Bus standard', disponible: true },
      { id: 2, titre: 'Pack Confort', type: 'confort', prix: 4500, duree: 12, description: 'Pack confort', hotel: 'Hôtel 4*', transport: 'Bus climatisé', disponible: true },
      { id: 3, titre: 'Pack Ramadan', type: 'ramadan', prix: 7000, duree: 15, description: 'Pack spécial Ramadan', hotel: 'Hôtel 4*', transport: 'Bus VIP', disponible: true },
      { id: 4, titre: 'Pack Premium', type: 'premium', prix: 8200, duree: 14, description: 'Pack premium', hotel: 'Hôtel 5*', transport: 'Transport privé', disponible: true }
    ];
    this.selectedPack = demosPacks.find(p => p.id === this.packId);
    if (!this.selectedPack) {
      this.error = 'Pack non trouvé';
    }
  }

  prefillUserData() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.reservationForm.patchValue({
          nom: user.nom || user.name || '',
          prenom: user.prenom || user.firstName || '',
          email: user.email || '',
          telephone: user.telephone || '',
          adresse: user.adresse || '',
          code_postal: user.code_postal || '',
          ville: user.ville || '',
          pays: user.pays || 'Tunisie',
          nationalite: user.nationalite || 'Tunisienne',
        });
      } catch (e) {
        console.warn('Erreur parsing user data', e);
      }
    }
  }

  calculerDateRetour(dateDepart: string) {
    if (dateDepart && this.selectedPack) {
      const date = new Date(dateDepart);
      date.setDate(date.getDate() + this.selectedPack.duree);
      this.dateRetour = date.toISOString().split('T')[0];
      this.reservationForm.patchValue({ date_retour: this.dateRetour });
    }
  }

  calculateTotal(): number {
    const typeChambre = this.reservationForm.get('type_chambre')?.value || 'double';
    const nombrePersonnes = this.reservationForm.get('nombre_personnes')?.value || 1;
    if (!this.selectedPack) return 0;

    const option = this.typeChambreOptions.find(opt => opt.value === typeChambre);
    const multiplicateur = option?.multiplicateur || 1;
    let total = this.selectedPack.prix * multiplicateur * nombrePersonnes;

    if (this.reservationForm.get('assurance')?.value) total += 50 * nombrePersonnes;
    if (this.reservationForm.get('visa')?.value) total += 150 * nombrePersonnes;
    if (this.reservationForm.get('guide_prive')?.value) total += 200;

    return total;
  }

  onNombrePersonnesChange() {
    const personnes = this.reservationForm.get('nombre_personnes')?.value || 1;
    const chambres = Math.max(1, Math.ceil(personnes / 2));
    this.reservationForm.patchValue({ nombre_chambres: chambres });
  }

  getTypeChambreLabel(type: string): string {
    const option = this.typeChambreOptions.find(opt => opt.value === type);
    return option?.label || type;
  }

  async redirectToLogin() {
    const alert = await this.alertCtrl.create({
      header: 'Connexion requise',
      message: 'Vous devez être connecté pour effectuer une réservation.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Se connecter', handler: () => this.router.navigate(['/login'], { queryParams: { returnUrl: `/reservation/${this.packId}` } }) }
      ]
    });
    await alert.present();
  }

  resetUploads() {
    this.uploadedFiles = {};
    this.uploadProgress = {};
    this.uploadErrors = {};
    this.currentDemandeId = null;
  }

  resetDocument(type: string) {
    delete this.uploadedFiles[type];
    delete this.uploadProgress[type];
    delete this.uploadErrors[type];
  }

  onFileSelected(event: any, documentType: string) {
    const file = event.target.files[0];
    if (!file) return;

    const docConfig = this.documentsRequired.find(d => d.type === documentType);
    if (!docConfig) return;

    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    const acceptedTypes = docConfig.accept.split(',');
    const isAccepted = acceptedTypes.some(type => type.trim().toLowerCase() === fileExt);

    if (!isAccepted) {
      this.uploadErrors[documentType] = `Format non supporté. Formats acceptés: ${docConfig.accept}`;
      event.target.value = '';
      return;
    }

    if (file.size > docConfig.maxSize) {
      this.uploadErrors[documentType] = `Fichier trop volumineux. Maximum: ${docConfig.maxSize / (1024 * 1024)}MB`;
      event.target.value = '';
      return;
    }

    delete this.uploadErrors[documentType];

    this.uploadedFiles[documentType] = {
      file: file,
      type: documentType,
      progress: 0,
      uploaded: false
    };

    this.uploadProgress[documentType] = 0;
    const interval = setInterval(() => {
      if (this.uploadProgress[documentType] < 100) {
        this.uploadProgress[documentType] += 10;
        if (this.uploadedFiles[documentType]) {
          this.uploadedFiles[documentType].progress = this.uploadProgress[documentType];
        }
      } else {
        clearInterval(interval);
        if (this.uploadedFiles[documentType]) {
          this.uploadedFiles[documentType].uploaded = true;
        }
      }
    }, 100);
  }

  allRequiredDocumentsUploaded(): boolean {
    const required = this.documentsRequired.filter(d => d.required);
    return required.every(doc => this.uploadedFiles[doc.type]?.uploaded === true);
  }

  async uploadDocuments(demandeId: number): Promise<boolean> {
    console.log('📤 Upload des documents pour la demande ID:', demandeId);
    console.log('📦 Documents à uploader:', Object.keys(this.uploadedFiles));

    const uploadPromises = [];
    for (const [type, fileData] of Object.entries(this.uploadedFiles)) {
      if (fileData.uploaded && fileData.file) {
        console.log(`📄 Upload du document ${type} pour la demande ${demandeId}`);
        const promise = this.documentService.uploadDemandeDocument(demandeId, type, fileData.file).toPromise();
        uploadPromises.push(promise);
      }
    }

    if (uploadPromises.length > 0) {
      try {
        const results = await Promise.all(uploadPromises);
        console.log('✅ Tous les documents ont été uploadés avec succès:', results);
        return true;
      } catch (error) {
        console.error('❌ Erreur lors de l\'upload des documents:', error);
        return false;
      }
    }
    return true;
  }

  async submitReservation() {
    console.log('🚀 Soumission du formulaire...');

    Object.keys(this.reservationForm.controls).forEach(key => {
      this.reservationForm.get(key)?.markAsTouched();
    });

    if (this.reservationForm.invalid) {
      console.log('❌ Formulaire invalide');
      const invalidControls = this.getInvalidControls();
      console.log('Champs invalides:', invalidControls);
      const alert = await this.alertCtrl.create({
        header: '❌ Formulaire incomplet',
        message: 'Veuillez remplir tous les champs obligatoires correctement.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    if (!this.allRequiredDocumentsUploaded()) {
      console.log('❌ Documents manquants');
      const alert = await this.alertCtrl.create({
        header: '📎 Documents manquants',
        message: 'Veuillez uploader tous les documents requis (Passeport, Visa et Photo d\'identité).',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      console.log('❌ Token manquant');
      this.redirectToLogin();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Enregistrement de votre demande...',
      spinner: 'crescent'
    });
    await loading.present();

    const prixTotal = this.calculateTotal();
    const codeReservation = 'DEM-' + new Date().getTime().toString().slice(-8) + '-' + Math.random().toString(36).substring(2, 5).toUpperCase();

    const demandeData: DemandePersonnaliseeData = {
      nom: this.reservationForm.value.nom,
      prenom: this.reservationForm.value.prenom,
      email: this.reservationForm.value.email,
      telephone: this.reservationForm.value.telephone,
      date_naissance: this.reservationForm.value.date_naissance,
      lieu_naissance: this.reservationForm.value.lieu_naissance,
      nationalite: this.reservationForm.value.nationalite,
      passeport_numero: this.reservationForm.value.passeport_numero.toUpperCase(),
      passeport_expiration: this.reservationForm.value.passeport_expiration,
      adresse: this.reservationForm.value.adresse,
      code_postal: this.reservationForm.value.code_postal,
      ville: this.reservationForm.value.ville,
      pays: this.reservationForm.value.pays,
      nombre_personnes: this.reservationForm.value.nombre_personnes,
      nombre_chambres: this.reservationForm.value.nombre_chambres,
      type_chambre: this.reservationForm.value.type_chambre,
      date_depart: this.reservationForm.value.date_depart,
      date_retour: this.dateRetour,
      ville_depart: this.reservationForm.value.ville_depart,
      assurance: this.reservationForm.value.assurance || false,
      visa: this.reservationForm.value.visa || false,
      transport_local: this.reservationForm.value.transport_local || true,
      guide_prive: this.reservationForm.value.guide_prive || false,
      hotel_makkah: this.reservationForm.value.hotel_makkah,
      hotel_medina: this.reservationForm.value.hotel_medina,
      repas_inclus: this.reservationForm.value.repas || false,
      zamzam: this.reservationForm.value.zamzam || false,
      regime_alimentaire: this.reservationForm.value.regime_alimentaire,
      regime_alimentaire_autre: this.reservationForm.value.regime_alimentaire === 'autre' ? this.reservationForm.value.regime_alimentaire_autre : '',
      probleme_sante: this.reservationForm.value.probleme_sante || false,
      informations_medicales: this.reservationForm.value.probleme_sante ? this.reservationForm.value.informations_medicales : '',
      pack_titre: this.selectedPack.titre,
      pack_prix: this.selectedPack.prix,
      pack_duree: this.selectedPack.duree,
      pack_hotel: this.selectedPack.hotel,
      pack_transport: this.selectedPack.transport,
      prix_total: prixTotal,
      notes_pelerin: this.reservationForm.value.notes_pelerin || '',
      code_reservation: codeReservation,
      demandes_speciales: this.reservationForm.value.notes_pelerin || '',
      budget: this.selectedPack.prix,
      mode_paiement: 'stripe',       // 👈 On force Stripe
      statut_paiement: 'en_attente'
    };

    console.log('📦 Données envoyées à l\'API:', demandeData);

    this.demandeService.createDemande(demandeData).subscribe({
      next: async (response: any) => {
        console.log('✅ Réponse API:', response);

        if (response.success) {
          const demandeId = response.data?.id;
          this.currentDemandeId = demandeId;

          if (demandeId && Object.keys(this.uploadedFiles).length > 0) {
            console.log('📤 Upload des documents pour la demande ID:', demandeId);
            const uploadSuccess = await this.uploadDocuments(demandeId);
            if (uploadSuccess) {
              console.log('✅ Documents uploadés avec succès');
            } else {
              console.warn('⚠️ Demande créée mais certains documents n\'ont pas pu être uploadés');
            }
          }

          await loading.dismiss();

          const alert = await this.alertCtrl.create({
            header: '✅ Demande envoyée avec succès !',
            message: `
              Votre demande de réservation a été enregistrée.

              📋 Référence : ${response.data?.code_reservation || codeReservation}

              Un agent vous contactera dans les plus brefs délais pour confirmer votre voyage.
            `,
            buttons: [{
              text: 'Voir mes demandes',
              handler: () => this.router.navigate(['/pelerin-dashboard'])
            }, {
              text: 'Continuer',
              handler: () => this.router.navigate(['/omra-personnalise'])
            }]
          });
          await alert.present();

          this.resetForm();
          this.resetUploads();

        } else {
          await loading.dismiss();
          const alert = await this.alertCtrl.create({
            header: '❌ Erreur',
            message: response.message || 'Une erreur est survenue lors de l\'enregistrement.',
            buttons: ['OK']
          });
          await alert.present();
        }
      },
      error: async (error) => {
        await loading.dismiss();
        console.error('❌ Erreur API:', error);

        let errorMessage = 'Impossible de communiquer avec le serveur.';
        if (error.error?.message) errorMessage = error.error.message;
        else if (error.message) errorMessage = error.message;

        if (error.status === 422 && error.error?.errors) {
          const errors = error.error.errors;
          errorMessage = 'Erreurs de validation:\n';
          Object.keys(errors).forEach(key => {
            errorMessage += `- ${errors[key].join(', ')}\n`;
          });
        } else if (error.status === 401) {
          errorMessage = 'Session expirée. Veuillez vous reconnecter.';
          setTimeout(() => this.logout(), 2000);
        } else if (error.status === 0) {
          errorMessage = 'Impossible de joindre le serveur. Vérifiez votre connexion.';
        }

        const alert = await this.alertCtrl.create({
          header: '❌ Erreur',
          message: errorMessage,
          buttons: ['OK']
        });
        await alert.present();
      }
    });
  }

  resetForm() {
    this.reservationForm.reset({
      nombre_personnes: 1,
      nombre_chambres: 1,
      type_chambre: 'double',
      assurance: false,
      visa: false,
      transport_local: true,
      guide_prive: false,
      regime_alimentaire: 'normal',
      regime_alimentaire_autre: '',
      probleme_sante: false,
      informations_medicales: '',
      notes_pelerin: '',
      pays: 'Tunisie',
      hotel_makkah: 'standard',
      hotel_medina: 'standard',
      repas: false,
      zamzam: false
    });
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    this.router.navigate(['/home']);
  }

  getInvalidControls(): string[] {
    const invalid = [];
    const controls = this.reservationForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) invalid.push(name);
    }
    return invalid;
  }
}
