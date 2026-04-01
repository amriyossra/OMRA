import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { DemandePersonnaliseeService, DemandePersonnaliseeData } from '../../services/demande-personnalisee';
import { PackService } from '../../services/pack';

@Component({
  selector: 'app-omra-personnalise',
  templateUrl: './omra-personnalise.page.html',
  styleUrls: ['./omra-personnalise.page.scss'],
  standalone: false
})
export class OmraPersonnalisePage implements OnInit {
  omraForm: FormGroup;
  today: string = new Date().toISOString().split('T')[0];
  isLoading = false;
  errorMessage = '';
  showConfirmation = false;
  showResults = false;
  packsTrouves: any[] = [];
  currentStep: number = 1;
  selectedPackId: number | null = null;
  selectedPack: any = null;

  // Prix de base par catégorie
  private hotelPrices = {
    makkah: { standard: 800, confort: 1200, premium: 2000, luxe: 3000 },
    medina: { standard: 600, confort: 900, premium: 1500, luxe: 2500 }
  };

  private servicePrices = {
    assurance: 250,
    transport: 300,
    guide: 500,
    repas: 400,
    zamzam: 100,
    simCard: 50,
    accompagnateur: 800,
    visites: 200
  };

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private demandeService: DemandePersonnaliseeService,
    private packService: PackService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private router: Router
  ) {
    this.omraForm = this.fb.group({
      // Étape 1
      nombrePersonnes: ['', [Validators.required, Validators.min(1), Validators.max(20)]],
      duree: ['', [Validators.required, Validators.min(7), Validators.max(30)]],
      dateDepart: ['', Validators.required],
      villeDepart: ['', Validators.required],

      // Étape 2
      hotelMakkah: ['standard'],
      hotelMedina: ['standard'],
      typeChambre: ['double'],
      vue: ['standard'],
      chambresCommunicantes: [false],

      // Étape 3 - Services principaux
      visa: [true],
      assurance: [false],
      transport: [false],
      guide: [false],
      repas: [false],
      zamzam: [false],

      // Services optionnels
      simCard: [false],
      accompagnateur: [false],
      visites: [false],

      // Étape 4
      budgetMin: ['', Validators.min(0)],
      budgetMax: ['', Validators.min(0)],

      // Étape 5
      demandes: [''],
      telephone: ['', Validators.required],
      emailContact: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['packId']) {
        this.selectedPackId = parseInt(params['packId']);
        this.loadPackAndFillForm();
      } else if (params['pack']) {
        const packData = JSON.parse(params['pack']);
        this.selectedPack = packData;
        this.fillFormFromPack(packData);
        this.showAlert('Pack chargé', `Le pack "${packData.titre}" a été chargé.`);
      }
    });
  }

  async loadPackAndFillForm() {
    if (!this.selectedPackId) return;

    const loading = await this.loadingCtrl.create({
      message: 'Chargement du pack...',
      spinner: 'crescent'
    });
    await loading.present();

    this.packService.getPackById(this.selectedPackId).subscribe({
      next: async (response: any) => {
        await loading.dismiss();

        if (response.success && response.data) {
          this.selectedPack = response.data;
          this.fillFormFromPack(this.selectedPack);
          this.showAlert('Pack chargé', `Le pack "${this.selectedPack.titre}" a été chargé. Vous pouvez maintenant personnaliser votre demande.`);
        } else {
          this.showAlert('Erreur', 'Impossible de charger le pack sélectionné.');
        }
      },
      error: async (error: any) => {
        await loading.dismiss();
        console.error('Erreur chargement pack:', error);
        this.showAlert('Erreur', 'Erreur lors du chargement du pack.');
      }
    });
  }

  fillFormFromPack(pack: any) {
    console.log('📦 Remplissage formulaire avec pack:', pack);

    if (pack.duree) {
      this.omraForm.patchValue({ duree: pack.duree });
    }

    const hotelLevel = this.convertHotelToLevel(pack.hotel);
    if (hotelLevel) {
      this.omraForm.patchValue({
        hotelMakkah: hotelLevel,
        hotelMedina: hotelLevel
      });
    }

    this.analyzeServicesFromPack(pack.services);

    if (pack.prix) {
      const budgetMin = pack.prix * 0.9;
      const budgetMax = pack.prix * 1.2;
      this.omraForm.patchValue({
        budgetMin: Math.round(budgetMin),
        budgetMax: Math.round(budgetMax)
      });
    }

    const currentDemandes = this.omraForm.get('demandes')?.value || '';
    const packNote = `\n\n[Pack sélectionné: ${pack.titre} - ${pack.prix} TND/personne]`;
    this.omraForm.patchValue({
      demandes: currentDemandes + packNote
    });

    this.updateEstimation();
  }

  convertHotelToLevel(hotelString: string): string {
    const hotelLower = hotelString?.toLowerCase() || '';

    if (hotelLower.includes('5 étoiles') || hotelLower.includes('luxe')) {
      return 'luxe';
    } else if (hotelLower.includes('4 étoiles') || hotelLower.includes('supérieur')) {
      return 'premium';
    } else if (hotelLower.includes('3 étoiles') || hotelLower.includes('confort')) {
      return 'confort';
    }
    return 'standard';
  }

  analyzeServicesFromPack(servicesString: string) {
    if (!servicesString) return;

    const services = servicesString.toLowerCase();

    if (services.includes('assurance')) this.omraForm.patchValue({ assurance: true });
    if (services.includes('transport') || services.includes('navette')) this.omraForm.patchValue({ transport: true });
    if (services.includes('guide')) this.omraForm.patchValue({ guide: true });
    if (services.includes('repas') || services.includes('petit-déjeuner')) this.omraForm.patchValue({ repas: true });
    if (services.includes('zamzam')) this.omraForm.patchValue({ zamzam: true });
    if (services.includes('sim') || services.includes('carte')) this.omraForm.patchValue({ simCard: true });
    if (services.includes('accompagnateur')) this.omraForm.patchValue({ accompagnateur: true });
    if (services.includes('visite')) this.omraForm.patchValue({ visites: true });
  }

  updateEstimation() {
    console.log('Estimation mise à jour:', this.getEstimatedPrice());
  }

  nextStep() {
    if (this.validateCurrentStep()) {
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep() {
    this.currentStep--;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  validateCurrentStep(): boolean {
    switch (this.currentStep) {
      case 1:
        const nombrePersonnesValid = this.omraForm.get('nombrePersonnes')?.valid ?? false;
        const dureeValid = this.omraForm.get('duree')?.valid ?? false;
        const dateDepartValid = this.omraForm.get('dateDepart')?.valid ?? false;
        const villeDepartValid = this.omraForm.get('villeDepart')?.valid ?? false;

        const step1Valid = nombrePersonnesValid && dureeValid && dateDepartValid && villeDepartValid;

        if (!step1Valid) {
          this.showAlert('Information manquante', 'Veuillez remplir tous les champs de la première étape');
        }
        return step1Valid;
      default:
        return true;
    }
  }

  updatePersonnes(delta: number) {
    const current = this.omraForm.get('nombrePersonnes')?.value || 1;
    const newValue = Math.min(20, Math.max(1, current + delta));
    this.omraForm.patchValue({ nombrePersonnes: newValue });
    this.updateEstimation();
  }

  updateDuree(delta: number) {
    const current = this.omraForm.get('duree')?.value || 7;
    const newValue = Math.min(30, Math.max(7, current + delta));
    this.omraForm.patchValue({ duree: newValue });
    this.updateEstimation();
  }

  getBasePrice(): number {
    const hotelMakkah = this.omraForm.get('hotelMakkah')?.value || 'standard';
    const hotelMedina = this.omraForm.get('hotelMedina')?.value || 'standard';
    const duree = this.omraForm.get('duree')?.value || 7;

    const prixParJourMakkah = this.hotelPrices.makkah[hotelMakkah as keyof typeof this.hotelPrices.makkah] || 800;
    const prixParJourMedina = this.hotelPrices.medina[hotelMedina as keyof typeof this.hotelPrices.medina] || 600;

    const joursMakkah = Math.ceil(duree * 0.6);
    const joursMedina = duree - joursMakkah;

    return (prixParJourMakkah * joursMakkah) + (prixParJourMedina * joursMedina);
  }

  getServicesPrice(): number {
    let total = 0;
    Object.keys(this.servicePrices).forEach(service => {
      if (this.omraForm.get(service)?.value) {
        total += this.servicePrices[service as keyof typeof this.servicePrices];
      }
    });
    return total;
  }

  getEstimatedPrice(): number {
    return this.getBasePrice() + this.getServicesPrice();
  }

  getSelectedServicesCount(): number {
    let count = 0;
    const services = ['assurance', 'transport', 'guide', 'repas', 'zamzam', 'simCard', 'accompagnateur', 'visites'];
    services.forEach(service => {
      if (this.omraForm.get(service)?.value) count++;
    });
    return count;
  }

  getOptionalServicesCount(): number {
    let count = 0;
    if (this.omraForm.get('simCard')?.value) count++;
    if (this.omraForm.get('accompagnateur')?.value) count++;
    if (this.omraForm.get('visites')?.value) count++;
    return count;
  }

  getSelectedServicesNames(): string {
    const names: string[] = [];
    const serviceMap: { [key: string]: string } = {
      assurance: 'Assurance voyage',
      transport: 'Transport local',
      guide: 'Guide privé',
      repas: 'Repas inclus',
      zamzam: 'Eau Zamzam',
      simCard: 'Carte SIM',
      accompagnateur: 'Accompagnateur dédié',
      visites: 'Visites guidées'
    };

    Object.keys(serviceMap).forEach(service => {
      if (this.omraForm.get(service)?.value) {
        names.push(serviceMap[service]);
      }
    });

    return names.join(', ');
  }

  toggleService(serviceName: string): void {
    const control = this.omraForm.get(serviceName);
    if (control) {
      control.setValue(!control.value);
      this.updateEstimation();
    }
  }

  getVilleLabel(value: string): string {
    const villes: { [key: string]: string } = {
      tunis: 'Tunis',
      sfax: 'Sfax',
      sousse: 'Sousse',
      monastir: 'Monastir',
      nabeul: 'Nabeul'
    };
    return villes[value] || value;
  }

  getHotelLabel(value: string): string {
    const hotels: { [key: string]: string } = {
      standard: 'Standard (500m-1km)',
      confort: 'Confort (300-500m)',
      premium: 'Premium (moins de 300m)',
      luxe: 'Luxe (moins de 100m)'
    };
    return hotels[value] || value;
  }

  getChambreLabel(value: string): string {
    const chambres: { [key: string]: string } = {
      simple: 'Chambre simple (1 personne)',
      double: 'Chambre double (2 personnes)',
      triple: 'Chambre triple (3 personnes)',
      quadruple: 'Chambre quadruple (4 personnes)',
      suite: 'Suite familiale (4-6 personnes)'
    };
    return chambres[value] || value;
  }

  getVueLabel(value: string): string {
    const vues: { [key: string]: string } = {
      standard: 'Standard (cour intérieure)',
      ville: 'Vue sur la ville',
      haram: 'Vue sur le Haram'
    };
    return vues[value] || value;
  }

  getCategoryLabel(category: string): string {
    const categories: { [key: string]: string } = {
      eco: 'Éco',
      confort: 'Confort',
      premium: 'Premium',
      ramadan: 'Ramadan'
    };
    return categories[category] || category;
  }

  getServicesList(servicesString: string): string[] {
    if (!servicesString) return [];
    return servicesString.split('\n').filter(s => s.trim()).slice(0, 3);
  }

  async submitForm() {
    if (this.omraForm.invalid) {
      Object.keys(this.omraForm.controls).forEach(key => {
        this.omraForm.get(key)?.markAsTouched();
      });
      this.showAlert('Formulaire incomplet', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      const alert = await this.alertCtrl.create({
        header: 'Connexion requise',
        message: 'Vous devez être connecté pour rechercher des packs.',
        buttons: [
          { text: 'Annuler', role: 'cancel' },
          { text: 'Se connecter', handler: () => this.router.navigate(['/login']) }
        ]
      });
      await alert.present();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Recherche des packs disponibles...',
      spinner: 'crescent'
    });
    await loading.present();
    this.isLoading = true;
    this.errorMessage = '';
    this.showResults = false;

    const formValue = this.omraForm.value;

    this.packService.filterPacks(formValue).subscribe({
      next: async (response: any) => {
        await loading.dismiss();
        this.isLoading = false;

        console.log('Packs trouvés:', response);

        if (response.success && response.data) {
          this.packsTrouves = this.filtrerPacksAvances(response.data, formValue);
          this.showResults = true;

          if (this.packsTrouves.length === 0) {
            this.showAlert('Aucun résultat', 'Aucun pack ne correspond à vos critères. Vous pouvez envoyer une demande personnalisée.');
          }

          setTimeout(() => {
            const resultsSection = document.querySelector('.results-section');
            if (resultsSection) {
              resultsSection.scrollIntoView({ behavior: 'smooth' });
            }
          }, 100);
        } else {
          this.errorMessage = 'Impossible de récupérer les packs disponibles.';
        }
      },
      error: async (error: any) => {
        await loading.dismiss();
        this.isLoading = false;
        console.error('Erreur:', error);
        this.errorMessage = 'Une erreur est survenue lors de la recherche des packs.';

        const alert = await this.alertCtrl.create({
          header: 'Erreur',
          message: this.errorMessage,
          buttons: ['OK']
        });
        await alert.present();
      }
    });
  }

  filtrerPacksAvances(packs: any[], criteres: any): any[] {
    if (!packs || packs.length === 0) return [];

    return packs.filter(pack => {
      const dureeMatch = Math.abs(pack.duree - criteres.duree) <= 2;

      let personnesMatch = true;
      if (criteres.nombrePersonnes && criteres.typeChambre) {
        if (criteres.typeChambre === 'simple' && criteres.nombrePersonnes > 1) personnesMatch = false;
        else if (criteres.typeChambre === 'double' && criteres.nombrePersonnes > 2) personnesMatch = false;
        else if (criteres.typeChambre === 'triple' && criteres.nombrePersonnes > 3) personnesMatch = false;
        else if (criteres.typeChambre === 'quadruple' && criteres.nombrePersonnes > 4) personnesMatch = false;
      }

      let servicesMatch = true;
      if (criteres.assurance) {
        servicesMatch = servicesMatch && (pack.services?.toLowerCase().includes('assurance') || false);
      }
      if (criteres.guide) {
        servicesMatch = servicesMatch && (pack.services?.toLowerCase().includes('guide') || false);
      }
      if (criteres.repas) {
        servicesMatch = servicesMatch && (pack.services?.toLowerCase().includes('repas') || false);
      }

      return pack.disponible && dureeMatch && personnesMatch && servicesMatch;
    });
  }

  selectPackAndFill(pack: any) {
    this.selectedPack = pack;
    this.fillFormFromPack(pack);
    this.showAlert('Pack sélectionné', `Le pack "${pack.titre}" a été chargé dans le formulaire.`);
    this.currentStep = 1;
    this.showResults = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  reserverPack(packId: number) {
    const token = localStorage.getItem('token');
    if (!token) {
      this.presentLoginAlert();
      return;
    }
    this.router.navigate(['/reservation', packId]);
  }

  async envoyerDemandePersonnalisee() {
    const token = localStorage.getItem('token');
    if (!token) {
      this.presentLoginAlert();
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Envoi de votre demande...',
      spinner: 'crescent'
    });
    await loading.present();

    const formValue = this.omraForm.value;

    const data: DemandePersonnaliseeData = {
      nombre_personnes: formValue.nombrePersonnes,
      duree: formValue.duree,
      date_depart: formValue.dateDepart,
      ville_depart: formValue.villeDepart,
      hotel_makkah: formValue.hotelMakkah,
       mode_paiement: 'stripe',
      hotel_medina: formValue.hotelMedina,
      type_chambre: formValue.typeChambre,
      visa: formValue.visa,
      assurance: formValue.assurance,
      transport_local: formValue.transport,
      guide_prive: formValue.guide,
      repas_inclus: formValue.repas,
      zamzam: formValue.zamzam,
      budget_min: formValue.budgetMin ? Number(formValue.budgetMin) : undefined,
      budget_max: formValue.budgetMax ? Number(formValue.budgetMax) : undefined,
      demandes_speciales: formValue.demandes,

      nom: '',
      prenom: '',
      email: formValue.emailContact,
      telephone: formValue.telephone,
      date_naissance: '',
      lieu_naissance: '',
      nationalite: '',
      passeport_numero: '',
      passeport_expiration: '',
      adresse: '',
      code_postal: '',
      ville: '',
      pays: '',
      nombre_chambres: Math.ceil(formValue.nombrePersonnes / 2) || 1,
      regime_alimentaire: 'normal',
      probleme_sante: false,
      pack_titre: this.selectedPack?.titre || 'Demande personnalisée',
      pack_prix: this.selectedPack?.prix || this.getEstimatedPrice(),
      pack_duree: formValue.duree,
      prix_total: (this.selectedPack?.prix || this.getEstimatedPrice()) * formValue.nombrePersonnes,

      statut_paiement: 'en_attente',
      code_reservation: 'DEM-' + new Date().getTime().toString().slice(-8)
    };

    this.demandeService.createDemande(data).subscribe({
      next: async (response: any) => {
        await loading.dismiss();
        this.showConfirmation = true;
        this.showResults = false;
        this.resetForm();

        setTimeout(() => this.showConfirmation = false, 5000);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        const alert = await this.alertCtrl.create({
          header: '✅ Demande envoyée',
          message: 'Votre demande personnalisée a été envoyée avec succès. Un agent vous contactera.',
          buttons: ['OK']
        });
        await alert.present();
      },
      error: async (error: any) => {
        await loading.dismiss();
        console.error('❌ Erreur:', error);
        let message = 'Une erreur est survenue. Veuillez réessayer.';
        if (error.status === 422) message = 'Données invalides. Vérifiez les champs.';
        else if (error.status === 401) message = 'Votre session a expiré. Veuillez vous reconnecter.';
        else if (error.error?.message) message = error.error.message;

        this.errorMessage = message;
        const alert = await this.alertCtrl.create({ header: '❌ Erreur', message, buttons: ['OK'] });
        await alert.present();
      }
    });
  }

  async presentLoginAlert() {
    const alert = await this.alertCtrl.create({
      header: 'Connexion requise',
      message: 'Vous devez être connecté pour effectuer cette action.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Se connecter', handler: () => this.router.navigate(['/login']) }
      ]
    });
    await alert.present();
  }

  cacherResultats() {
    this.showResults = false;
    this.packsTrouves = [];
    setTimeout(() => {
      document.querySelector('.form-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  resetForm() {
    this.currentStep = 1;
    this.selectedPack = null;
    this.omraForm.reset({
      nombrePersonnes: '',
      duree: '',
      dateDepart: '',
      villeDepart: '',
      hotelMakkah: 'standard',
      hotelMedina: 'standard',
      typeChambre: 'double',
      vue: 'standard',
      chambresCommunicantes: false,
      visa: true,
      assurance: false,
      transport: false,
      guide: false,
      repas: false,
      zamzam: false,
      simCard: false,
      accompagnateur: false,
      visites: false,
      budgetMin: '',
      budgetMax: '',
      demandes: '',
      telephone: '',
      emailContact: ''
    });
    this.errorMessage = '';
    this.showConfirmation = false;
    this.showResults = false;
    this.packsTrouves = [];
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }
}
