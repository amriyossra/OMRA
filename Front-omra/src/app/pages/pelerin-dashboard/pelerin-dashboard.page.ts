import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { AlertController, LoadingController } from '@ionic/angular';
import { ReservationService } from '../../services/reservation';
import { DocumentService } from '../../services/document';
import { PackService } from '../../services/pack';
import { NotificationsService } from '../../services/notifications';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { DemandePersonnaliseeService } from '../../services/demande-personnalisee';
import { MessageService } from '../../services/message.service';

interface UploadedFile {
  file: File;
  type: string;
  progress: number;
  uploaded: boolean;
  error?: string;
  documentId?: number;
}

interface MesReservation {
  id: number;
  type: 'standard' | 'personnalisee';
  pack_id?: number;
  pack_titre: string;
  pack_category?: string;
  pack_description?: string;
  date_depart?: string;
  date_retour?: string;
  statut: string;
  prix_total: number;
  mode_paiement: string;
  nombre_personnes: number;
  nombre_chambres?: number;
  created_at: string;
  duree?: number;
  notes?: string;
  demandes_speciales?: string;
  notes_pelerin?: string;
  assurance?: boolean;
  visa?: boolean;
  transport_local?: boolean;
  guide_prive?: boolean;
  documents?: any[];
  ville_depart?: string;
  hotel_makkah?: string;
  hotel_medina?: string;
  type_chambre?: string;
  repas_inclus?: boolean;
  zamzam?: boolean;
  code_reservation?: string;
  numero_vol_depart?: string;
  numero_vol_retour?: string;
  heure_depart?: string;
  heure_retour?: string;
  terminal_depart?: string;
  terminal_retour?: string;
  lieu_rendez_vous?: string;
  heure_rendez_vous?: string;
  contact_urgence_nom?: string;
  contact_urgence_telephone?: string;
  informations_supplementaires?: string;
  payment_status?: string;
}

@Component({
  selector: 'app-pelerin-dashboard',
  templateUrl: './pelerin-dashboard.page.html',
  styleUrls: ['./pelerin-dashboard.page.scss'],
  standalone: false
})
export class PelerinDashboardPage implements OnInit {
  currentDemandeUploadId: number | null = null;
  uploadHighlight: boolean = false;
  requestingAgentId: number | null = null;
  // ============ UTILISATEUR ============
  user = {
    id: null as number | null,
    name: 'Pèlerin Omra',
    prenom: '',
    nom: '',
    role: 'Pèlerin',
    email: '',
    telephone: '',
    adresse: '',
    ville: '',
    pays: '',
    code_postal: '',
    nationalite: '',
    avatar: 'https://ui-avatars.com/api/?name=Pelerin+Omra&background=1e3c72&color=fff&size=128'
  };
  userAvatar: string = this.user.avatar;
  notificationCount: number = 0;
  unreadMessagesCount: number = 0;
  showProfileMenu: boolean = false;

  // ============ MES RÉSERVATIONS ============
  mesReservations: MesReservation[] = [];
  filteredReservations: MesReservation[] = [];
  loadingReservations: boolean = false;
  reservationFilter: string = 'tous';

  // ============ MODALS ============
  showReservationDetailsModal: boolean = false;
  selectedReservation: MesReservation | null = null;
  packDetails: any = null;
  showDocuments: boolean = false;

  // ============ UPLOAD DE DOCUMENTS ============
  uploadedFiles: { [key: string]: UploadedFile } = {};
  uploadErrors: { [key: string]: string } = {};
  uploadProgress: { [key: string]: number } = {};
  currentReservationId: number | null = null;
  currentReservationUploadId: number | null = null;
  // Liste statique de tous les types possibles (utilisée pour fallback)
  documentsRequired = [
    { type: 'passeport', label: 'Passeport', required: false, accept: '.pdf,.jpg,.jpeg,.png', maxSize: 5 * 1024 * 1024 },
    { type: 'photo', label: "Photo d'identité", required: false, accept: '.jpg,.jpeg,.png', maxSize: 2 * 1024 * 1024 },
    { type: 'visa', label: 'Visa', required: false, accept: '.pdf,.jpg,.jpeg,.png', maxSize: 3 * 1024 * 1024 },
    { type: 'certificat_medical', label: 'Certificat médical', required: false, accept: '.pdf,.jpg,.jpeg,.png', maxSize: 3 * 1024 * 1024 },
    { type: 'assurance', label: "Attestation d'assurance", required: false, accept: '.pdf,.jpg,.jpeg,.png', maxSize: 3 * 1024 * 1024 }
  ];
  // Liste dynamique qui sera utilisée lorsqu'un lien d'upload est cliqué
  dynamicRequiredDocuments: any[] = [];

  // ============ GESTION DES DEMANDES DE DOCUMENTS ============
  documentRequests: any[] = [];
  pendingDocumentRequest: boolean = false;

  // ============ OPTIONS ============
  nationalites = ['Tunisienne', 'Française', 'Algérienne', 'Marocaine', 'Libyenne', 'Autre'];
  today: string = new Date().toISOString().split('T')[0];

  // ============ PAIEMENT ============
  paymentRequesting: { [key: number]: boolean } = {};

  // ============ PAGINATION ============
  pageSize: number = 10;
  currentPage: number = 1;
  totalPages: number = 1;

  constructor(
    private router: Router,
    private reservationService: ReservationService,
    private demandeService: DemandePersonnaliseeService,
    private documentService: DocumentService,
    private packService: PackService,
    private notificationsService: NotificationsService,
    private messageService: MessageService,
    private fb: FormBuilder,
    private alertCtrl: AlertController,
    private http: HttpClient,
    private loadingCtrl: LoadingController
  ) {}

  ngOnInit() {
    console.log('📌 PelerinDashboard - Chargement initial');
    if (!this.checkUserRole()) return;
    this.loadUserData();
    this.loadUnreadCount();
    this.loadUnreadMessages();
  }
 private async getAgentIdFromBackend(targetId: number, isDemande: boolean): Promise<number | null> {
    try {
        const url = isDemande
            ? `${environment.apiUrl}/demandes/${targetId}/agent`
            : `${environment.apiUrl}/reservations/${targetId}/agent`;
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };
        const response: any = await this.http.get(url, { headers }).toPromise();
        if (response && response.success && response.agent_id) {
            return response.agent_id;
        }
        return null;
    } catch (error) {
        console.error('Erreur récupération agent depuis backend:', error);
        return null;
    }
}
  checkUserRole(): boolean {
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');
    console.log('🔍 PelerinDashboard - Vérification rôle:', role);
    console.log('🔍 PelerinDashboard - Token existe:', !!token);
    if (!token) {
      console.log('❌ Pas de token, redirection login');
      this.router.navigate(['/login']);
      return false;
    }
    if (role !== 'pelerin') {
      console.log('❌ Rôle incorrect pour pèlerin dashboard:', role);
      if (role === 'agent') {
        this.router.navigate(['/agent-dashboard']);
      } else if (role === 'admin') {
        this.router.navigate(['/admin-dashboard']);
      } else {
        this.router.navigate(['/login']);
      }
      return false;
    }
    console.log('✅ Rôle pèlerin validé');
    return true;
  }

  ionViewWillEnter() {
    if (!this.checkUserRole()) return;
    console.log('🔄 Page pèlerin-dashboard va s\'afficher - Rechargement des données');
    this.loadUserData();
    this.loadAllReservations();
    this.loadDocumentRequests();
    this.loadUnreadCount();
    this.loadUnreadMessages();
    this.checkUrlParamsForUpload();
  }

  checkUrlParamsForUpload() {
    const urlParams = new URLSearchParams(window.location.search);
    const shouldUpload = urlParams.get('upload');
    const demandeId = urlParams.get('demande');
    const reservationId = urlParams.get('reservation');

    if (shouldUpload === 'true') {
      console.log('📎 Demande d\'upload de documents détectée');
      if (demandeId) {
        this.currentDemandeUploadId = parseInt(demandeId, 10);
        console.log('📎 Upload pour demande personnalisée ID:', this.currentDemandeUploadId);
        this.loadRequiredDocumentsFromNotification('demande', this.currentDemandeUploadId);
      }
      if (reservationId) {
        this.currentReservationUploadId = parseInt(reservationId, 10);
        console.log('📎 Upload pour réservation ID:', this.currentReservationUploadId);
        this.loadRequiredDocumentsFromNotification('reservation', this.currentReservationUploadId);
      }
      setTimeout(() => {
        this.showDocuments = true;
        this.uploadHighlight = true;
        setTimeout(() => {
          const uploadSection = document.querySelector('.documents-section-luxury');
          if (uploadSection) {
            uploadSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            uploadSection.classList.add('upload-section-highlight');
            setTimeout(() => uploadSection.classList.remove('upload-section-highlight'), 3000);
          }
        }, 500);
        this.showAlert('Documents requis', 'Veuillez télécharger les documents demandés pour votre demande.');
      }, 1000);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }

 async loadRequiredDocumentsFromNotification(type: 'reservation' | 'demande', id: number) {
  try {
    console.log(`🔍 Chargement notifications pour ${type} ${id}`);
    const response = await this.notificationsService.getNotifications().toPromise();
    console.log('📢 Notifications reçues:', response?.data);

    if (response && response.success && response.data) {
      const relevantNotif = response.data.find((n: any) => {
        if (n.type !== 'documents_requis') return false;
        let meta = n.metadata;
        if (typeof meta === 'string') meta = JSON.parse(meta);
        if (type === 'reservation' && meta.reservation_id == id) return true;
        if (type === 'demande' && meta.demande_id == id) return true;
        return false;
      });

      if (relevantNotif) {
        console.log('✅ Notification trouvée:', relevantNotif);
        let meta = relevantNotif.metadata;
        if (typeof meta === 'string') meta = JSON.parse(meta);
        const requestedDocs = meta.documents || [];
        // Ne garder que les documents demandés (sauf passeport et photo)
        this.dynamicRequiredDocuments = this.documentsRequired.filter(doc => requestedDocs.includes(doc.type));
        if (this.dynamicRequiredDocuments.length === 0) {
          this.dynamicRequiredDocuments = this.documentsRequired.filter(d => d.type !== 'passeport' && d.type !== 'photo');
        }
        this.requestingAgentId = relevantNotif.sender_id || null;
        console.log('📢 Agent ID extrait de la notification:', this.requestingAgentId);
      } else {
        console.warn('❌ Aucune notification de documents requis trouvée pour', type, id);
        this.dynamicRequiredDocuments = this.documentsRequired.filter(d => d.type !== 'passeport' && d.type !== 'photo');
      }
    } else {
      console.warn('❌ Pas de réponse ou pas de données');
      this.dynamicRequiredDocuments = this.documentsRequired.filter(d => d.type !== 'passeport' && d.type !== 'photo');
    }
  } catch (error) {
    console.error('Erreur chargement documents requis:', error);
    this.dynamicRequiredDocuments = this.documentsRequired.filter(d => d.type !== 'passeport' && d.type !== 'photo');
  }
}

  // ============ CHARGEMENT DES DONNÉES UTILISATEUR ============
  loadUserData() {
    const userStr = localStorage.getItem('user');
    const userId = localStorage.getItem('userId');

    if (userStr) {
      try {
        const userData = JSON.parse(userStr);
        this.user.id = userData.id || (userId ? parseInt(userId, 10) : null);
        this.user.prenom = userData.prenom || '';
        this.user.nom = userData.nom || '';
        this.user.name = (userData.prenom && userData.nom)
          ? `${userData.prenom} ${userData.nom}`
          : (userData.name || 'Pèlerin Omra');
        this.user.email = userData.email || '';
        this.user.telephone = userData.telephone || '';
        this.user.adresse = userData.adresse || '';
        this.user.ville = userData.ville || '';
        this.user.pays = userData.pays || 'Tunisie';
        this.user.code_postal = userData.code_postal || '';
        this.user.nationalite = userData.nationalite || 'Tunisienne';

        const initials = this.getInitials(this.user.name);
        this.user.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=1e3c72&color=fff&size=128&bold=true&length=2`;
        this.userAvatar = this.user.avatar;

        console.log('✅ Données utilisateur chargées:', {
          id: this.user.id,
          name: this.user.name,
          email: this.user.email
        });
      } catch (e) {
        console.warn('Erreur parsing user data', e);
        this.setDefaultUserData();
      }
    } else if (userId) {
      this.user.id = parseInt(userId, 10);
      console.log('👤 ID utilisateur trouvé:', this.user.id);
    } else {
      this.setDefaultUserData();
    }
  }

  private setDefaultUserData() {
    this.user.name = 'Pèlerin Omra';
    this.user.email = '';
    this.user.avatar = 'https://ui-avatars.com/api/?name=Pelerin+Omra&background=1e3c72&color=fff&size=128';
    this.userAvatar = this.user.avatar;
  }

  private getInitials(name: string): string {
    if (!name) return 'PO';
    const parts = name.split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  getCurrentUserId(): number | null {
    if (this.user.id) return this.user.id;
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user?.id) return user.id;
      } catch (e) {}
    }
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      const id = parseInt(storedUserId, 10);
      if (!isNaN(id)) return id;
    }
    return null;
  }

  // ============ CHARGEMENT DES RÉSERVATIONS ============
  loadAllReservations() {
    this.loadingReservations = true;
    const userId = this.getCurrentUserId();
    console.log('📌 Chargement de toutes les réservations pour userId:', userId);
    if (!userId) {
      console.warn('⚠️ Aucun userId trouvé');
      this.loadingReservations = false;
      this.mesReservations = [];
      this.filteredReservations = [];
      return;
    }

    this.reservationService.getUserReservations(userId).subscribe({
      next: (response: any) => {
        console.log('✅ Réservations standard reçues:', response);

        let standardReservations: MesReservation[] = [];

        if (response?.success && response?.data && Array.isArray(response.data)) {
          standardReservations = response.data.map((r: any) => ({
            id: r.id,
            type: 'standard' as const,
            pack_id: r.pack_id,
            pack_titre: r.pack_titre || r.pack?.titre || 'Pack sans titre',
            pack_category: r.pack_category || r.pack?.category || null,
            pack_description: r.pack?.description,
            date_depart: r.date_depart,
            date_retour: r.date_retour,
            statut: r.statut || 'en_attente',
            prix_total: r.prix_total || 0,
            mode_paiement: 'Carte Bancaire (Stripe)', // Force Stripe
            acompte: 0,
            nombre_personnes: r.nombre_personnes || 1,
            nombre_chambres: r.nombre_chambres || 1,
            created_at: r.created_at,
            demandes_speciales: r.demandes_speciales,
            notes_pelerin: r.notes_pelerin,
            assurance: r.assurance || false,
            visa: r.visa || false,
            transport_local: r.transport_local || false,
            guide_prive: r.guide_prive || false,
            documents: r.documents || [],
            code_reservation: r.code_reservation,
            numero_vol_depart: r.numero_vol_depart,
            numero_vol_retour: r.numero_vol_retour,
            heure_depart: r.heure_depart,
            heure_retour: r.heure_retour,
            terminal_depart: r.terminal_depart,
            terminal_retour: r.terminal_retour,
            lieu_rendez_vous: r.lieu_rendez_vous,
            heure_rendez_vous: r.heure_rendez_vous,
            contact_urgence_nom: r.contact_urgence_nom,
            contact_urgence_telephone: r.contact_urgence_telephone,
            informations_supplementaires: r.informations_supplementaires,
            payment_status: r.payment_status
          }));
        }

        console.log('📦 Réservations standard formatées:', standardReservations.length);
        this.mesReservations = standardReservations;
        this.loadDemandesPersonnalisees();
      },
      error: (err: any) => {
        console.error('❌ Erreur chargement réservations standard:', err);
        this.mesReservations = [];
        this.loadDemandesPersonnalisees();
      }
    });
  }

  loadDemandesPersonnalisees() {
    const userId = this.getCurrentUserId();
    console.log('📌 Chargement des demandes personnalisées pour userId:', userId);

    this.demandeService.getMesDemandes().subscribe({
      next: (response: any) => {
        console.log('✅ Demandes personnalisées reçues:', response);

        let demandesPersonnalisees: MesReservation[] = [];

        if (response?.success && response?.data && Array.isArray(response.data)) {
          demandesPersonnalisees = response.data.map((d: any) => ({
            id: d.id,
            type: 'personnalisee' as const,
            pack_id: d.pack_id,
            pack_titre: d.pack_titre || 'Demande personnalisée',
            pack_category: 'personnalisee',
            pack_description: d.demandes_speciales,
            date_depart: d.date_depart,
            date_retour: d.date_retour,
            statut: d.statut || 'en_attente',
            prix_total: d.prix_total || d.pack_prix || 0,
            mode_paiement: 'Carte Bancaire (Stripe)', // Force Stripe
            acompte: 0,
            nombre_personnes: d.nombre_personnes || 1,
            nombre_chambres: d.nombre_chambres || Math.ceil((d.nombre_personnes || 1) / 2),
            created_at: d.created_at,
            demandes_speciales: d.demandes_speciales,
            notes_pelerin: d.notes_pelerin,
            assurance: d.assurance || false,
            visa: d.visa || false,
            transport_local: d.transport_local || false,
            guide_prive: d.guide_prive || false,
            documents: d.documents || [],
            ville_depart: d.ville_depart,
            hotel_makkah: d.hotel_makkah,
            hotel_medina: d.hotel_medina,
            type_chambre: d.type_chambre,
            repas_inclus: d.repas_inclus,
            zamzam: d.zamzam,
            duree: d.duree || d.pack_duree,
            code_reservation: d.code_reservation,
            payment_status: d.payment_status
          }));
        }

        console.log('📦 Demandes personnalisées formatées:', demandesPersonnalisees.length);

        this.mesReservations = [...this.mesReservations, ...demandesPersonnalisees];

        console.log('📊 Nombre total de réservations (standard + personnalisées):', this.mesReservations.length);

        this.mesReservations.sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        this.loadingReservations = false;
        this.filterReservations();
      },
      error: (err: any) => {
        console.error('❌ Erreur chargement demandes personnalisées:', err);
        this.loadingReservations = false;
        this.filterReservations();
      }
    });
  }

  filterReservations() {
    if (this.reservationFilter === 'tous') {
      this.filteredReservations = [...this.mesReservations];
    } else {
      this.filteredReservations = this.mesReservations.filter(
        r => r.statut === this.reservationFilter
      );
    }
    this.updatePagination();
    console.log('📋 Réservations filtrées:', this.filteredReservations.length);
  }

  onFilterChange(filter: string) {
    this.reservationFilter = filter;
    this.filterReservations();
  }

  getReservationsCountByStatus(status: string): number {
    if (status === 'tous') return this.mesReservations.length;
    return this.mesReservations.filter(r => r.statut === status).length;
  }

  // ============ PAGINATION ============
  get paginatedReservations(): MesReservation[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredReservations.slice(start, start + this.pageSize);
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredReservations.length / this.pageSize);
    if (this.currentPage > this.totalPages) this.currentPage = this.totalPages || 1;
  }
  isPaymentAllowed(res: MesReservation): boolean {
  if (!res) return false;
  const statutNormalized = (res.statut || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return statutNormalized === 'confirmee' && res.payment_status !== 'completed';
}

  changePageSize() {
    this.currentPage = 1;
    this.updatePagination();
  }

  prevPage() {
    if (this.currentPage > 1) this.currentPage--;
  }

  nextPage() {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  // ============ STATUTS ET LABELS ============
  getStatutLabel(statut: string | undefined): string {
    if (!statut) return 'En attente';
    const labels: {[key: string]: string} = {
      'en_attente': 'En attente',
      'traitee': 'Traitée',
      'convertie': 'Convertie',
      'refusee': 'Refusée',
      'validée': 'Validée',
      'confirmee': 'Confirmée',
      'en_cours': 'En cours',
      'terminee': 'Terminée',
      'annulee': 'Annulée'
    };
    return labels[statut] || statut;
  }

  getStatutClass(statut: string | undefined): string {
    if (!statut) return 'en_attente';
    switch (statut) {
      case 'en_attente': return 'en_attente';
      case 'traitee': return 'traitee';
      case 'convertie': return 'confirmee';
      case 'validée':
      case 'confirmee': return 'confirmee';
      case 'refusée':
      case 'refusee':
      case 'annulee': return 'annulee';
      default: return '';
    }
  }

  getHotelLabel(value: string): string {
    const hotels: { [key: string]: string } = {
      standard: '⭐ Standard (500m-1km)',
      confort: '⭐⭐ Confort (300-500m)',
      premium: '⭐⭐⭐ Premium (moins de 300m)',
      luxe: '⭐⭐⭐⭐ Luxe (moins de 100m)'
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

  // ============ PAIEMENT ============
  requestPayment(reservationId: number) {
    this.paymentRequesting[reservationId] = true;
    this.reservationService.requestPayment(reservationId).subscribe({
      next: (response: any) => {
        this.paymentRequesting[reservationId] = false;
        if (response.success) {
          this.showAlert('Succès', response.message);
        } else {
          this.showAlert('Erreur', response.message);
        }
      },
      error: (err) => {
        this.paymentRequesting[reservationId] = false;
        const message = err.error?.message || 'Impossible d\'envoyer le lien de paiement.';
        this.showAlert('Erreur', message);
      }
    });
  }

  // ============ VÉRIFICATION DES DROITS ============
  canModifyProfile(): boolean {
    if (this.mesReservations.length === 0) return true;
    const hasActiveReservation = this.mesReservations.some(r =>
      r.statut === 'en_attente' || r.statut === 'confirmee' || r.statut === 'en_cours' || r.statut === 'traitee'
    );
    return !hasActiveReservation;
  }

  canUploadDocuments(): boolean {
    if (this.mesReservations.length === 0) return false;
    if (this.pendingDocumentRequest) return true;
    const hasPendingReservation = this.mesReservations.some(r => r.statut === 'en_attente');
    return hasPendingReservation;
  }

  hasReservationWithStatus(): boolean {
    return this.mesReservations.length > 0;
  }

  getReservationStatusMessage(): string {
    const activeReservation = this.mesReservations.find(r =>
      r.statut === 'en_attente' || r.statut === 'confirmee' || r.statut === 'en_cours' || r.statut === 'traitee'
    );

    if (activeReservation) {
      if (activeReservation.type === 'personnalisee') {
        switch(activeReservation.statut) {
          case 'en_attente': return 'en attente de traitement par l\'agent (demande personnalisée)';
          case 'traitee': return 'en cours de traitement (demande personnalisée)';
          default: return activeReservation.statut;
        }
      } else {
        switch(activeReservation.statut) {
          case 'en_attente': return 'en attente de traitement par l\'agent';
          case 'traitee': return 'en cours de traitement';
          case 'confirmee': return 'déjà confirmée';
          case 'en_cours': return 'en cours de voyage';
          default: return activeReservation.statut;
        }
      }
    }
    return 'traitée';
  }

  hasPendingDocumentRequest(): boolean {
    return this.pendingDocumentRequest;
  }

  // ============ NOTIFICATIONS ============
  loadUnreadCount() {
    this.notificationsService.getUnreadCount().subscribe({
      next: (res: any) => { if (res.success) this.notificationCount = res.count; },
      error: () => {}
    });
  }

  // ============ MESSAGES ============
  loadUnreadMessages() {
    this.messageService.getUnreadCount().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.unreadMessagesCount = res.count;
          console.log('📩 Messages non lus:', this.unreadMessagesCount);
        }
      },
      error: (err) => console.error('Erreur chargement messages non lus:', err)
    });
  }

  openMessages() {
    this.router.navigate(['/pelerin-messages']);
  }

  loadDocumentRequests() {
    const userId = this.getCurrentUserId();
    if (!userId) return;

    this.notificationsService.getNotifications().subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          const hasDocRequest = res.data.some((n: any) =>
            n.type === 'documents_requis' && !n.is_read
          );
          this.pendingDocumentRequest = hasDocRequest;
        }
      },
      error: () => {}
    });
  }

  async viewNotifications(): Promise<void> {
    this.router.navigate(['/notifications']);
  }

  // ============ GESTION DES RÉSERVATIONS ============
  async viewReservationDetails(reservation: MesReservation) {
    this.selectedReservation = reservation;
    this.showReservationDetailsModal = true;
    this.packDetails = null;

    if (reservation.type === 'standard' && reservation.id) {
      const loading = await this.loadingCtrl.create({ message: 'Chargement des détails...' });
      await loading.present();

      this.reservationService.getReservation(reservation.id).subscribe({
        next: (response: any) => {
          loading.dismiss();
          if (response.success && response.data) {
            this.selectedReservation = {
              ...this.selectedReservation,
              ...response.data,
              numero_vol_depart: response.data.numero_vol_depart,
              numero_vol_retour: response.data.numero_vol_retour,
              heure_depart: response.data.heure_depart,
              heure_retour: response.data.heure_retour,
              terminal_depart: response.data.terminal_depart,
              terminal_retour: response.data.terminal_retour,
              lieu_rendez_vous: response.data.lieu_rendez_vous,
              heure_rendez_vous: response.data.heure_rendez_vous,
              contact_urgence_nom: response.data.contact_urgence_nom,
              contact_urgence_telephone: response.data.contact_urgence_telephone,
              informations_supplementaires: response.data.informations_supplementaires
            };
          }
        },
        error: (err: any) => {
          loading.dismiss();
          console.error('Erreur chargement détails:', err);
        }
      });
    }
  }

  closeReservationDetailsModal() {
    this.showReservationDetailsModal = false;
    this.selectedReservation = null;
    this.packDetails = null;
  }

  hasOptions(reservation: MesReservation | null): boolean {
    if (!reservation) return false;
    return !!(reservation.assurance || reservation.visa ||
              reservation.transport_local || reservation.guide_prive ||
              reservation.repas_inclus || reservation.zamzam);
  }

  getMontantRestant(reservation: MesReservation | null): number {
    if (!reservation) return 0;
    return reservation.prix_total || 0;
  }

  // ============ GESTION DES IMAGES ============
  getPackImage(pack: any): string {
    if (pack?.type === 'personnalisee' || pack?.pack_category === 'personnalisee') {
      return 'assets/images/omra-personnalisee.jpg';
    }

    if (pack?.image) {
      return this.getImagePath(pack.image);
    }

    switch(pack?.pack_category) {
      case 'premium': return 'assets/images/omra-premium.jpg';
      case 'confort': return 'assets/images/omra-confort.jpg';
      case 'eco': return 'assets/images/omra-eco.jpg';
      case 'ramadan': return 'assets/images/omra-ramadan.jpg';
      default: return 'assets/images/omra-default.jpg';
    }
  }

  handleImageError(event: any) {
    event.target.src = 'assets/images/omra-default.jpg';
  }

  private getImagePath(imageName: string): string {
    if (!imageName) return '';
    if (imageName.startsWith('http')) return imageName;
    return `assets/images/${imageName}`;
  }

  // ============ PROFIL ============
  editProfile() {
    if (!this.canModifyProfile()) {
      this.showAlert('Information', 'Vous ne pouvez pas modifier votre profil car une réservation est en cours de traitement.');
      return;
    }
    this.router.navigate(['/profile']);
  }

  goToProfile() {
    this.closeReservationDetailsModal();
    this.router.navigate(['/profile']);
  }

  toggleProfileMenu(): void {
    this.showProfileMenu = !this.showProfileMenu;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    const profileBtn = target.closest('.btn-profile');
    const profileDropdown = target.closest('.profile-dropdown');
    if (!profileBtn && !profileDropdown) {
      this.showProfileMenu = false;
    }
  }

  // ============ DOCUMENTS ============
  openUploadModal() {
    if (!this.canUploadDocuments()) {
      this.showAlert('Information', 'L\'upload de documents n\'est pas possible actuellement.');
      return;
    }
    this.showDocuments = !this.showDocuments;
  }

  resetUploads() {
    this.uploadedFiles = {};
    this.uploadProgress = {};
    this.uploadErrors = {};
    this.currentReservationId = null;
    this.requestingAgentId = null;
    this.dynamicRequiredDocuments = []; // Réinitialiser les documents dynamiques
  }

  onFileSelected(event: any, documentType: string) {
    const file = event.target.files[0];
    if (!file) return;

    // Utiliser dynamicRequiredDocuments si disponible, sinon documentsRequired
    const docList = this.dynamicRequiredDocuments.length > 0 ? this.dynamicRequiredDocuments : this.documentsRequired;
    const docConfig = docList.find(d => d.type === documentType);
    if (!docConfig) return;

    const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();
    const acceptedTypes = docConfig.accept.split(',');
    const isAccepted = acceptedTypes.some((type: string) => type.trim().toLowerCase() === fileExt);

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
    const docList = this.dynamicRequiredDocuments.length > 0 ? this.dynamicRequiredDocuments : this.documentsRequired;
    const required = docList.filter(d => d.required);
    return required.every(doc => this.uploadedFiles[doc.type]?.uploaded === true);
  }

 async uploadAllDocuments() {
  const docList = this.dynamicRequiredDocuments.length > 0 ? this.dynamicRequiredDocuments : this.documentsRequired;
  if (!this.allRequiredDocumentsUploaded()) {
    this.showAlert('Erreur', 'Veuillez télécharger tous les documents requis.');
    return;
  }

  let targetId: number | null = null;
  let isDemande = false;

  if (this.currentReservationUploadId) {
    targetId = this.currentReservationUploadId;
    isDemande = false;
  } else if (this.currentDemandeUploadId) {
    targetId = this.currentDemandeUploadId;
    isDemande = true;
  } else {
    const pendingReservation = this.mesReservations.find(r => r.type === 'standard' && r.statut === 'en_attente');
    const pendingDemande = this.mesReservations.find(r => r.type === 'personnalisee' && r.statut === 'en_attente');
    if (pendingReservation) {
      targetId = pendingReservation.id;
      isDemande = false;
    } else if (pendingDemande) {
      targetId = pendingDemande.id;
      isDemande = true;
    }
  }

  if (!targetId) {
    this.showAlert('Erreur', 'Aucune réservation ou demande en attente trouvée.');
    return;
  }

  const reservationExists = this.mesReservations.some(r =>
    r.id === targetId && (isDemande ? r.type === 'personnalisee' : r.type === 'standard')
  );
  if (!reservationExists) {
    this.showAlert('Erreur', 'Impossible de trouver la réservation ou demande correspondante.');
    return;
  }

  const loading = await this.loadingCtrl.create({ message: 'Envoi des documents...' });
  await loading.present();

  let success = true;
  let uploadErrors: string[] = [];

  for (const [type, fileData] of Object.entries(this.uploadedFiles)) {
    if (fileData.uploaded && fileData.file) {
      try {
        if (isDemande) {
          await this.documentService.uploadDemandeDocument(targetId, type, fileData.file).toPromise();
        } else {
          await this.documentService.uploadDocument(targetId, type, fileData.file).toPromise();
        }
        console.log(`✅ Document ${type} uploadé pour ${isDemande ? 'demande' : 'réservation'} #${targetId}`);
      } catch (error: any) {
        success = false;
        uploadErrors.push(`${type}: ${error?.message || 'Erreur inconnue'}`);
      }
    }
  }

  loading.dismiss();

  if (success) {
    this.showAlert('Succès', 'Documents envoyés avec succès.');
    this.showDocuments = false;
    this.resetUploads();
    this.loadAllReservations();

    // --- NOTIFICATION À L'AGENT ---
    try {
      let agentId: number | null = null;

      // 1. Priorité à l'ID récupéré de la notification (pour les demandes personnalisées)
      if (this.requestingAgentId) {
        agentId = this.requestingAgentId;
        console.log('📢 Agent ID via notification:', agentId);
      }
      // 2. Pour une réservation standard, on cherche l'agent via le pack
      else if (!isDemande) {
        const reservation = this.mesReservations.find(r => r.id === targetId);
        if (reservation && reservation.pack_id) {
          try {
            const packResponse = await this.packService.getPackById(reservation.pack_id).toPromise();
            if (packResponse?.success && packResponse.data?.user_id) {
              agentId = packResponse.data.user_id;
              console.log('📢 Agent ID via pack:', agentId);
            }
          } catch (e) {
            console.error('Erreur récupération pack:', e);
          }
        }
      }

      // 3. Fallback : si toujours null, on tente de récupérer l'agent depuis la réservation via une route API
      if (!agentId && !isDemande) {
        console.log('🔍 Fallback: appel API /reservations/{id}/agent');
        try {
          const token = localStorage.getItem('token');
          const headers = { 'Authorization': `Bearer ${token}` };
          const response: any = await this.http.get(`${environment.apiUrl}/reservations/${targetId}/agent`, { headers }).toPromise();
          if (response && response.success && response.agent_id) {
            agentId = response.agent_id;
            console.log('📢 Agent ID via API:', agentId);
          }
        } catch (e) {
          console.error('Erreur appel API agent:', e);
        }
      }

      if (agentId) {
        const message = `✅ Le pèlerin a téléchargé les documents demandés pour ${isDemande ? 'la demande personnalisée' : 'la réservation'} #${targetId}.`;
        console.log('📡 Envoi notification à l\'agent:', agentId);
        const result = await this.notificationsService.sendNotification(agentId, 'agent', message).toPromise();
        console.log('✅ Réponse backend:', result);
      } else {
        console.error('❌ Aucun agent trouvé pour la notification');
        this.showAlert('Attention', 'Documents envoyés, mais impossible d\'informer l\'agent.');
      }
    } catch (e) {
      console.error('❌ Erreur envoi notification:', e);
    }

    // Réinitialiser
    this.currentReservationUploadId = null;
    this.currentDemandeUploadId = null;
    this.requestingAgentId = null;
  } else {
    this.showAlert('Erreur', `Erreur lors de l'envoi de certains documents:\n${uploadErrors.join('\n')}`);
  }
}
  getDocIcon(type: string): string {
    const icons: any = {
      passeport: 'id-card-outline',
      photo: 'camera-outline',
      visa: 'document-text-outline',
      certificat_medical: 'medkit-outline',
      assurance: 'shield-checkmark-outline'
    };
    return icons[type] || 'document-outline';
  }

  // ============ UTILS ============
  formatDate(dateString?: string | null): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'N/A';
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }

  // ============ DÉCONNEXION ============
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    localStorage.removeItem('role');
    this.router.navigate(['/home']);
  }
}
