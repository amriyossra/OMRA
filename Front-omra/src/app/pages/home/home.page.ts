import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, LoadingController } from '@ionic/angular';
import { PackService } from '../../services/pack';
import { DocumentService } from '../../services/document';
import { ReservationService, ReservationData } from '../../services/reservation';
import { TestimonialService, Testimonial } from '../../services/testimonial';

interface UploadedFile {
  file: File;
  type: string;
  progress: number;
  uploaded: boolean;
  error?: string;
  documentId?: number;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false
})
export class HomePage implements OnInit, OnDestroy {
  // ============ PACKS ============
  packs: any[] = [];
  filteredPacks: any[] = [];
  loading: boolean = false;
  errorMessage: string = '';
  searchQuery: string = '';
  typeFilter: string = 'tous';
  sortBy: string = 'date';
  groupesDisponibles: any[] = [];
  // ============ MODAL DÉTAILS PACK ============
  showPackDetailsModal: boolean = false;
  selectedPackForDetails: any = null;

  // ============ MODAL DE RÉSERVATION ============
  selectedPack: any = null;
  showReservationModal: boolean = false;
  reservationForm: FormGroup;
  today: string = new Date().toISOString().split('T')[0];

  // ============ UPLOAD DE FICHIERS ============
  uploadedFiles: { [key: string]: UploadedFile } = {};
  uploadErrors: { [key: string]: string } = {};
  uploadProgress: { [key: string]: number } = {};
  currentReservationId: number | null = null;

  // ============ OPTIONS DU FORMULAIRE ============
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

  documentsRequired = [
    { type: 'passeport', label: 'Passeport', required: true, accept: '.pdf,.jpg,.jpeg,.png', maxSize: 5 * 1024 * 1024 },
    { type: 'photo', label: "Photo d'identité", required: true, accept: '.jpg,.jpeg,.png', maxSize: 2 * 1024 * 1024 },
    { type: 'visa', label: 'Visa', required: false, accept: '.pdf,.jpg,.jpeg,.png', maxSize: 3 * 1024 * 1024 }
  ];

  // ============ TESTIMONIALS ============
  testimonials: Testimonial[] = [];
  showTestimonialModal = false;
  editingTestimonial: Testimonial | null = null;
  newTestimonial: { rating: number; comment: string; reservation_id?: number } = { rating: 5, comment: '' };
  loadingTestimonials: boolean = false;
  userTestimonialId: number | null = null;

  constructor(
    private router: Router,
    private packService: PackService,
    private documentService: DocumentService,
    private reservationService: ReservationService,
    private fb: FormBuilder,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private testimonialService: TestimonialService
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
      pays: ['', Validators.required],
      nombre_personnes: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
      nombre_chambres: [1, [Validators.required, Validators.min(1)]],
      type_chambre: ['double', Validators.required],
      assurance: [false],
      visa: [false],
      transport_local: [true],
      guide_prive: [false],
      regime_alimentaire: ['normal'],
      regime_alimentaire_autre: [''],
      probleme_sante: [false],
      informations_medicales: [''],
      group_id: [null],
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
  }

  ngOnInit() {
    this.loadPacks();
    this.prefillUserData();
    this.loadTestimonials();
    window.addEventListener('scroll', this.handleScroll.bind(this));
  }

  ngOnDestroy() {
    window.removeEventListener('scroll', this.handleScroll.bind(this));
    document.body.style.overflow = '';
  }

  handleScroll() {
    const header = document.querySelector('app-header');
    if (header) {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
  }

  // ============ CHARGEMENT DES PACKS ============
  loadPacks() {
    this.loading = true;
    this.errorMessage = '';

    this.packService.getPublicPacks().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.packs = res.data.map((pack: any) => {
            let category = pack.category || pack.type;
            const categoryMap: { [key: string]: string } = {
              'économique': 'eco',
              'confort': 'confort',
              'ramadan': 'ramadan',
              'premium': 'premium'
            };
            if (category && categoryMap[category]) {
              category = categoryMap[category];
            }
            return { ...pack, category: category || 'eco' };
          });
          this.filteredPacks = [...this.packs];
          this.sortPacks();
        } else {
          this.errorMessage = 'Impossible de récupérer les formules Omra';
        }
        this.loading = false;
      },
      error: () => {
        this.loadDemoPacks();
        this.loading = false;
      }
    });
  }

  private loadDemoPacks() {
    this.packs = [
      {
        id: 1,
        titre: 'Omra Essentielle',
        category: 'eco',
        prix: 4000,
        duree: 15,
        hotel: 'Hôtel 4 étoiles',
        transport: 'Avion économique',
        description: 'Une expérience spirituelle authentique avec un hébergement confortable et un accompagnement personnalisé.',
        services: '- Billet d\'avion A/R\n- Hébergement en chambre double\n- Repas halal (petit-déjeuner et dîner)\n- Transport aéroport/hôtel\n- Assistance 24h/24'
      },
      {
        id: 2,
        titre: 'Omra Confort',
        category: 'confort',
        prix: 5500,
        duree: 12,
        hotel: 'Hôtel 5 étoiles',
        transport: 'Avion affaires',
        description: 'Vivez l\'Omra dans des conditions optimales avec des prestations haut de gamme.',
        services: '- Billet d\'avion A/R (classe affaires)\n- Hébergement en chambre supérieure\n- Repas complets\n- Transport privé\n- Guide francophone\n- Assistance VIP'
      },
      {
        id: 3,
        titre: 'Omra Ramadan',
        category: 'ramadan',
        prix: 4800,
        duree: 20,
        hotel: 'Hôtel 4 étoiles',
        transport: 'Avion économique',
        description: 'Un séjour spécialement conçu pour vivre pleinement le mois sacré du Ramadan à La Mecque et Médine.',
        services: '- Billet d\'avion A/R\n- Hébergement proche du Haram\n- Repas pour le Suhoor et Iftar\n- Transport pour les prières\n- Programme spirituel quotidien\n- Cadeaux de bienvenue'
      },
      {
        id: 4,
        titre: 'Omra Premium',
        category: 'premium',
        prix: 7500,
        duree: 14,
        hotel: 'Hôtel 5 étoiles Luxe',
        transport: 'Avion première classe',
        description: 'L\'excellence pour un voyage spirituel inoubliable avec des services sur mesure.',
        services: '- Billet d\'avion A/R (première classe)\n- Hébergement de luxe\n- Repas gastronomiques\n- Transport VIP\n- Guide personnel\n- Assistance dédiée 24h/24\n- Chambre avec vue sur le Haram'
      }
    ];
    this.filteredPacks = [...this.packs];
    this.sortPacks();
  }

  // ============ FILTRES ET TRI ============
  filterPacks() {
    let filtered = [...this.packs];

    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(p =>
        p.titre.toLowerCase().includes(query) ||
        (p.category && p.category.toLowerCase().includes(query)) ||
        (p.description && p.description.toLowerCase().includes(query))
      );
    }

    if (this.typeFilter !== 'tous') {
      filtered = filtered.filter(p => p.category === this.typeFilter);
    }

    this.filteredPacks = filtered;
    this.sortPacks();
  }

  sortPacks() {
    switch (this.sortBy) {
      case 'prix-asc':
        this.filteredPacks.sort((a, b) => a.prix - b.prix);
        break;
      case 'prix-desc':
        this.filteredPacks.sort((a, b) => b.prix - a.prix);
        break;
      case 'duree':
        this.filteredPacks.sort((a, b) => b.duree - a.duree);
        break;
      default:
        break;
    }
  }

  resetFilters() {
    this.searchQuery = '';
    this.typeFilter = 'tous';
    this.sortBy = 'date';
    this.filteredPacks = [...this.packs];
  }

  // ============ STATISTIQUES ============
  getActivePacksCount(): number {
    return this.packs.length;
  }

  getStartingPrice(): number {
    if (this.packs.length === 0) return 0;
    return Math.min(...this.packs.map(p => p.prix));
  }

  // ============ NAVIGATION ============
  scrollToPacks() {
    const packsSection = document.querySelector('.packs-section');
    if (packsSection) {
      packsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // ============ GESTION MODAL DÉTAILS PACK ============
  openPackDetails(pack: any) {
    this.selectedPackForDetails = pack;
    this.showPackDetailsModal = true;
    document.body.style.overflow = 'hidden';
  }

  closePackDetailsModal() {
    this.showPackDetailsModal = false;
    this.selectedPackForDetails = null;
    document.body.style.overflow = '';
  }

  // ============ GESTION MODAL RÉSERVATION ============
  openReservationForm(pack: any, event?: Event) {
    if (event) {
      event.stopPropagation();
    }

    const token = localStorage.getItem('token');
    if (!token) {
      this.promptLogin();
      return;
    }

    this.selectedPack = pack;
    this.showReservationModal = true;
    this.resetForm();
    this.resetUploads();
    this.prefillUserData();
    this.reservationService.getGroupesDisponibles(pack.id).subscribe({
  next: (res: any) => {
    console.log('Groupes reçus :', res);
    if (res.success) {
      this.groupesDisponibles = res.data;
      // si un seul groupe, le sélectionner automatiquement
      if (this.groupesDisponibles.length === 1) {
        this.reservationForm.patchValue({ group_id: this.groupesDisponibles[0].id });
      }
    }
  },
  error: (err) => console.error('Erreur chargement groupes :', err)
});
    const personnes = this.reservationForm.get('nombre_personnes')?.value || 1;
    this.reservationForm.patchValue({
      nombre_chambres: Math.ceil(personnes / 2)
    });

    document.body.style.overflow = 'hidden';

  }

  closeReservationModal() {
    this.showReservationModal = false;
    this.selectedPack = null;
    this.resetUploads();
    document.body.style.overflow = '';
  }

  async promptLogin() {
    const alert = await this.alertCtrl.create({
      header: 'Connexion requise',
      message: 'Vous devez être connecté pour effectuer une réservation.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Se connecter', handler: () => this.router.navigate(['/login']) }
      ]
    });
    await alert.present();
  }

  // ============ MÉTHODES POUR UPLOAD ============
  resetUploads() {
    this.uploadedFiles = {};
    this.uploadProgress = {};
    this.uploadErrors = {};
    this.currentReservationId = null;
  }

  onFileSelected(event: any, documentType: string) {
    const file = event.target.files[0];
    if (!file) return;

    const docConfig = this.documentsRequired.find(d => d.type === documentType);
    if (!docConfig) return;

    // Vérifier l'extension du fichier
    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    const acceptedTypes = docConfig.accept.split(',');
    const isAccepted = acceptedTypes.some(type => type.trim().toLowerCase() === fileExt);

    if (!isAccepted) {
      this.uploadErrors[documentType] = `Format non supporté. Formats acceptés: ${docConfig.accept}`;
      event.target.value = '';
      return;
    }

    // Vérifier la taille du fichier
    if (file.size > docConfig.maxSize) {
      this.uploadErrors[documentType] = `Fichier trop volumineux. Maximum: ${docConfig.maxSize / (1024 * 1024)}MB`;
      event.target.value = '';
      return;
    }

    // Supprimer les erreurs précédentes
    delete this.uploadErrors[documentType];

    // Stocker le fichier
    this.uploadedFiles[documentType] = {
      file: file,
      type: documentType,
      progress: 0,
      uploaded: false
    };

    this.uploadProgress[documentType] = 0;

    // Simuler la progression de l'upload (pour l'expérience utilisateur)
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
    const requiredDocs = this.documentsRequired.filter(d => d.required);
    return requiredDocs.every(doc => this.uploadedFiles[doc.type]?.uploaded === true);
  }

  async uploadDocuments(reservationId: number): Promise<boolean> {
    const uploadPromises: Promise<any>[] = [];

    for (const [type, fileData] of Object.entries(this.uploadedFiles)) {
      if (fileData.uploaded && fileData.file) {
        const promise = this.documentService.uploadDocument(reservationId, type, fileData.file).toPromise();
        uploadPromises.push(promise);
      }
    }

    if (uploadPromises.length > 0) {
      try {
        await Promise.all(uploadPromises);
        return true;
      } catch (error) {
        console.error('Erreur lors de l\'upload des documents:', error);
        return false;
      }
    }
    return true;
  }

  // ============ PRÉ-REMPLISSAGE ============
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
        console.warn('Erreur parsing user', e);
      }
    }
  }

  // ============ SOUMISSION RÉSERVATION ============
  async submitReservation() {
    // Marquer tous les champs comme touchés pour afficher les erreurs
    Object.keys(this.reservationForm.controls).forEach(key => {
      this.reservationForm.get(key)?.markAsTouched();
    });

    // Vérifier la validité du formulaire
    if (this.reservationForm.invalid) {
      const alert = await this.alertCtrl.create({
        header: '❌ Formulaire incomplet',
        message: 'Veuillez remplir tous les champs obligatoires correctement.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    // Vérifier que tous les documents requis sont uploadés
    if (!this.allRequiredDocumentsUploaded()) {
      const missingDocs = this.documentsRequired
        .filter(d => d.required && !this.uploadedFiles[d.type]?.uploaded)
        .map(d => d.label);

      const alert = await this.alertCtrl.create({
        header: '📎 Documents manquants',
        message: `Veuillez uploader les documents suivants :\n- ${missingDocs.join('\n- ')}`,
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      this.promptLogin();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Enregistrement de votre réservation...',
      spinner: 'crescent'
    });
    await loading.present();

    const prixTotal = this.calculateTotal();


    const reservationData: ReservationData = {
      pack_id: this.selectedPack.id,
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
      assurance: this.reservationForm.value.assurance || false,
      visa: this.reservationForm.value.visa || false,
      transport_local: this.reservationForm.value.transport_local || true,
      guide_prive: this.reservationForm.value.guide_prive || false,
      type_chambre: this.reservationForm.value.type_chambre,
      regime_alimentaire: this.reservationForm.value.regime_alimentaire,
      regime_alimentaire_autre: this.reservationForm.value.regime_alimentaire === 'autre'
        ? this.reservationForm.value.regime_alimentaire_autre
        : '',
      probleme_sante: this.reservationForm.value.probleme_sante || false,
      informations_medicales: this.reservationForm.value.probleme_sante
        ? this.reservationForm.value.informations_medicales
        : '',
      prix_total: prixTotal,

      group_id: this.reservationForm.value.group_id,
      notes_pelerin: this.reservationForm.value.notes_pelerin || '',
      statut: 'en_attente',
      code_reservation: 'OMRA-' + new Date().getTime().toString().slice(-8)
    };

    this.reservationService.createReservation(reservationData).subscribe({
      next: async (response: any) => {
        if (response.success) {
          const reservationId = response.data?.id;

          // Upload des documents si une réservation a été créée
          if (reservationId) {
            const uploadSuccess = await this.uploadDocuments(reservationId);
            if (!uploadSuccess) {
              console.warn('Upload de documents partiellement échoué');
            }
          }

          await loading.dismiss();

          const alert = await this.alertCtrl.create({
            header: '✅ Réservation confirmée !',
            message: `Votre réservation a été enregistrée avec succès.\n\n📋 Référence : ${response.data?.code_reservation || reservationData.code_reservation}\n\nUn agent vous contactera dans les plus brefs délais.`,
            buttons: [{
              text: 'Voir mes réservations',
              handler: () => {
                this.closeReservationModal();
                this.router.navigate(['/pelerin-dashboard']);
              }
            }, {
              text: 'Continuer',
              handler: () => {
                this.closeReservationModal();
              }
            }]
          });
          await alert.present();

          this.resetForm();
          this.resetUploads();

        } else {
          await loading.dismiss();
          const alert = await this.alertCtrl.create({
            header: '❌ Erreur',
            message: response.message || 'Une erreur est survenue lors de la réservation.',
            buttons: ['OK']
          });
          await alert.present();
        }
      },
      error: async (error) => {
        await loading.dismiss();
        let errorMessage = 'Impossible de communiquer avec le serveur.';

        if (error.status === 422 && error.error?.errors) {
          errorMessage = 'Erreurs de validation :\n';
          Object.keys(error.error.errors).forEach(key => {
            errorMessage += `- ${key} : ${error.error.errors[key].join(', ')}\n`;
          });
        } else if (error.error?.message) {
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
    });
  }

  // ============ MÉTHODES DE CALCUL ============
  calculateTotal(): number {
    const typeChambre = this.reservationForm.get('type_chambre')?.value || 'double';
    const nombrePersonnes = this.reservationForm.get('nombre_personnes')?.value || 1;
    if (!this.selectedPack) return 0;

    const option = this.typeChambreOptions.find(opt => opt.value === typeChambre);
    const multiplicateur = option?.multiplicateur || 1;
    return this.selectedPack.prix * multiplicateur * nombrePersonnes;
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
      notes_pelerin: ''
    });
  }

  // ============ TESTIMONIALS ============
  loadTestimonials() {
    this.loadingTestimonials = true;

    this.testimonialService.getPublicTestimonials().subscribe({
      next: (res: any) => {
        this.loadingTestimonials = false;
        if (res && res.success && res.data) {
          this.testimonials = res.data;

          this.testimonials.sort((a, b) => {
            const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
            const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
            return dateB - dateA;
          });

          if (this.isLoggedIn()) {
            this.testimonialService.getMyTestimonials().subscribe({
              next: (myRes: any) => {
                if (myRes && myRes.success && myRes.data && myRes.data.length > 0) {
                  const userTestimonial = myRes.data[0];
                  this.userTestimonialId = userTestimonial.id;

                  this.testimonials = this.testimonials.map(t => ({
                    ...t,
                    can_modify: t.id === userTestimonial.id
                  }));
                } else {
                  this.userTestimonialId = null;
                }
              },
              error: (err) => {
                console.error('Erreur chargement avis utilisateur', err);
                this.userTestimonialId = null;
              }
            });
          } else {
            this.userTestimonialId = null;
          }
        } else {
          this.testimonials = [];
        }
      },
      error: (err) => {
        this.loadingTestimonials = false;
        console.error('Erreur chargement avis publics', err);
        this.loadDemoTestimonials();
      }
    });
  }

  private loadDemoTestimonials() {
    this.testimonials = [
      {
        id: 1,
        user_name: 'Ahmed Ben Ali',
        rating: 5,
        comment: 'Une expérience spirituelle inoubliable. L\'organisation était parfaite et l\'accompagnement exceptionnel. Je recommande vivement OmraTravel à tous les pèlerins !',
        created_at: new Date().toISOString(),
        can_modify: false
      },
      {
        id: 2,
        user_name: 'Fatima Mansour',
        rating: 5,
        comment: 'Je remercie toute l\'équipe pour leur professionnalisme et leur bienveillance. Mon Omra s\'est déroulée dans les meilleures conditions. Que Dieu les récompense.',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        can_modify: false
      },
      {
        id: 3,
        user_name: 'Mohamed Karoui',
        rating: 4,
        comment: 'Très bonne organisation, hôtels confortables et guide très compétent. Service client réactif. Je referai appel à leurs services pour mon prochain voyage.',
        created_at: new Date(Date.now() - 172800000).toISOString(),
        can_modify: false
      },
      {
        id: 4,
        user_name: 'Sofia Ben Salah',
        rating: 5,
        comment: 'Un grand merci pour cette belle expérience. Tout était parfait du début à la fin. L\'équipe est à l\'écoute et très professionnelle.',
        created_at: new Date(Date.now() - 259200000).toISOString(),
        can_modify: false
      }
    ];
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  hasUserTestimonial(): boolean {
    return this.userTestimonialId !== null;
  }

  openTestimonialModal() {
    if (!this.isLoggedIn()) {
      this.promptLoginForTestimonial();
      return;
    }

    if (this.hasUserTestimonial() && !this.editingTestimonial) {
      const existingTestimonial = this.testimonials.find(t => t.id === this.userTestimonialId);
      if (existingTestimonial) {
        this.editTestimonial(existingTestimonial);
        return;
      }
    }

    this.editingTestimonial = null;
    this.newTestimonial = { rating: 5, comment: '' };
    this.showTestimonialModal = true;
    document.body.style.overflow = 'hidden';
  }

  async promptLoginForTestimonial() {
    const alert = await this.alertCtrl.create({
      header: 'Connexion requise',
      message: 'Vous devez être connecté pour donner votre avis.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Se connecter', handler: () => this.router.navigate(['/login']) }
      ]
    });
    await alert.present();
  }

  editTestimonial(t: Testimonial) {
    if (t.id !== this.userTestimonialId) {
      this.showAlert('Erreur', 'Vous ne pouvez modifier que votre propre avis.');
      return;
    }

    this.editingTestimonial = t;
    this.newTestimonial = { rating: t.rating, comment: t.comment };
    this.showTestimonialModal = true;
    document.body.style.overflow = 'hidden';
  }

  closeTestimonialModal() {
    this.showTestimonialModal = false;
    this.editingTestimonial = null;
    document.body.style.overflow = '';
  }

  setRating(rating: number) {
    this.newTestimonial.rating = rating;
  }

  async submitTestimonial() {
    if (!this.newTestimonial.comment.trim()) {
      const alert = await this.alertCtrl.create({
        header: 'Champ requis',
        message: 'Veuillez saisir votre avis.',
        buttons: ['OK']
      });
      await alert.present();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: this.editingTestimonial ? 'Mise à jour en cours...' : 'Envoi en cours...',
      spinner: 'crescent'
    });
    await loading.present();

    if (this.editingTestimonial) {
      this.testimonialService.updateTestimonial(this.editingTestimonial.id!, {
        rating: this.newTestimonial.rating,
        comment: this.newTestimonial.comment
      }).subscribe({
        next: async (res) => {
          await loading.dismiss();

          const index = this.testimonials.findIndex(t => t.id === this.editingTestimonial!.id);
          if (index !== -1) {
            this.testimonials[index] = {
              ...this.testimonials[index],
              rating: this.newTestimonial.rating,
              comment: this.newTestimonial.comment,
              can_modify: true
            };
          }

          const alert = await this.alertCtrl.create({
            header: '✅ Succès',
            message: 'Votre avis a été mis à jour avec succès.',
            buttons: ['OK']
          });
          await alert.present();
          this.closeTestimonialModal();
          this.loadTestimonials();
        },
        error: async (err) => {
          await loading.dismiss();
          const alert = await this.alertCtrl.create({
            header: '❌ Erreur',
            message: err.error?.message || 'Erreur lors de la mise à jour de votre avis.',
            buttons: ['OK']
          });
          await alert.present();
        }
      });
    } else {
      this.testimonialService.createTestimonial({
        rating: this.newTestimonial.rating,
        comment: this.newTestimonial.comment
      }).subscribe({
        next: async (res) => {
          await loading.dismiss();

          if (res && res.success && res.data) {
            const newId = res.data.id;
            if (newId !== undefined && newId !== null) {
              this.userTestimonialId = newId;
            }

            const alert = await this.alertCtrl.create({
              header: '✨ Merci !',
              message: 'Votre avis a été soumis avec succès. Il sera visible après validation par notre équipe.',
              buttons: ['OK']
            });
            await alert.present();
            this.loadTestimonials();
            this.closeTestimonialModal();
          } else {
            const alert = await this.alertCtrl.create({
              header: '❌ Erreur',
              message: res?.message || 'Une erreur est survenue lors de l\'envoi.',
              buttons: ['OK']
            });
            await alert.present();
          }
        },
        error: async (err) => {
          await loading.dismiss();
          let errorMsg = 'Erreur lors de l\'envoi de votre avis.';

          if (err.status === 400 && err.error?.message?.includes('déjà')) {
            errorMsg = 'Vous avez déjà donné un avis. Vous pouvez le modifier directement.';
          } else if (err.error?.message) {
            errorMsg = err.error.message;
          }

          const alert = await this.alertCtrl.create({
            header: '❌ Erreur',
            message: errorMsg,
            buttons: ['OK']
          });
          await alert.present();
        }
      });
    }
  }

  async deleteTestimonial(t: Testimonial) {
    if (t.id !== this.userTestimonialId) {
      this.showAlert('Erreur', 'Vous ne pouvez supprimer que votre propre avis.');
      return;
    }

    const confirm = await this.alertCtrl.create({
      header: 'Confirmation',
      message: 'Voulez-vous vraiment supprimer votre avis ? Cette action est irréversible.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          role: 'destructive',
          handler: async () => {
            const loading = await this.loadingCtrl.create({
              message: 'Suppression en cours...',
              spinner: 'crescent'
            });
            await loading.present();

            this.testimonialService.deleteTestimonial(t.id!).subscribe({
              next: async () => {
                await loading.dismiss();

                this.testimonials = this.testimonials.filter(tm => tm.id !== t.id);
                this.userTestimonialId = null;

                const alert = await this.alertCtrl.create({
                  header: '🗑️ Supprimé',
                  message: 'Votre avis a été supprimé avec succès.',
                  buttons: ['OK']
                });
                await alert.present();
                this.loadTestimonials();
              },
              error: async (err) => {
                await loading.dismiss();
                const alert = await this.alertCtrl.create({
                  header: '❌ Erreur',
                  message: err.error?.message || 'Erreur lors de la suppression de votre avis.',
                  buttons: ['OK']
                });
                await alert.present();
              }
            });
          }
        }
      ]
    });
    await confirm.present();
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }
}
