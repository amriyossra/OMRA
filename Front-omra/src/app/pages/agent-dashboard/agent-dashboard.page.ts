import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { AlertController, LoadingController, ModalController, AlertInput } from '@ionic/angular';
import { AuthService } from '../../services/auth';
import { PackService } from '../../services/pack';
import { NotificationsService } from '../../services/notifications';
import { ReservationService } from '../../services/reservation';
import { DemandePersonnaliseeService } from '../../services/demande-personnalisee';
import { DocumentService } from '../../services/document';
import { MessageService } from '../../services/message.service';
import { GroupService } from '../../services/group';
import { Subscription, interval } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { PackDetailsModalComponent } from '../../components/pack-details-modal/pack-details-modal.component';

// Interfaces (inchangées)
interface Pack {
  id: number;
  titre: string;
  description: string;
  prix: number;
  duree: number;
  hotel: string;
  transport: string;
  services: string;
  disponible: boolean;
  category: string;
  hotel_makkah?: string;
  hotel_medina?: string;
  type_chambre?: string;
  reservations?: number;
  created_at?: string;
}

interface Stats {
  totalPacks: number;
  packsChange: number;
  totalPilgrims: number;
  pilgrimsChange: number;
  activePilgrims: number;
  pendingRequests: number;
  pendingChange: number;
  urgentRequests: number;
  monthlyRevenue: number;
  revenueChange: number;
  demandesSurMesure: number;
}

interface PendingReservation {
  id: number;
  user_id?: number;
  pack_id: number;
  client_name: string;
  client_email: string;
  telephone?: string;
  status: string;
  created_at: string;
  notes?: string;
  date_depart?: string;
  date_retour?: string;
  prix_total?: number;
  mode_paiement?: string;
  passeport_numero?: string;
  nombre_personnes?: number;
  nombre_chambres?: number;
  type_chambre?: string;
  regime_alimentaire?: string;
  assurance?: boolean;
  visa?: boolean;
  transport_local?: boolean;
  guide_prive?: boolean;
  demandes_speciales?: string;
}

interface DemandePersonnalisee {
  id: number;
  user_id: number;
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  pack_titre?: string;
  pack_prix?: number;
  pack_duree?: number;
  prix_total?: number;

  mode_paiement?: string;
  date_depart?: string;
  date_retour?: string;
  ville_depart?: string;
  type_chambre?: string;
  nombre_personnes?: number;
  statut: string;
  created_at: string;
  demandes_speciales?: string;
  notes_pelerin?: string;
  code_reservation?: string;
  hotel_makkah?: string;
  hotel_medina?: string;
  assurance?: boolean;
  visa?: boolean;
  transport_local?: boolean;
  guide_prive?: boolean;
  repas_inclus?: boolean;
  zamzam?: boolean;
}

@Component({
  selector: 'app-agent-dashboard',
  templateUrl: './agent-dashboard.page.html',
  styleUrls: ['./agent-dashboard.page.scss'],
  standalone: false
})
export class AgentDashboardPage implements OnInit, OnDestroy {
  userPrenom: string = '';
  userNom: string = '';
  userName: string = '';
  userEmail: string = '';
  userTelephone: string = '';
  userAvatar: string = 'https://ui-avatars.com/api/?name=Agent&background=0A5C36&color=fff&size=128';
  currentDate: Date = new Date();
  confirmedReservations: PendingReservation[] = [];

  selectedGroupe: any = null;
  showGroupeDetailsModal: boolean = false;

  notificationCount: number = 0;
  unreadNotificationsCount: number = 0;
  unreadMessagesCount: number = 0;
  showPackModal: boolean = false;
  showProfileModal: boolean = false;
  profileMode: 'view' | 'edit' | 'settings' = 'view';

  packs: Pack[] = [];
  filteredPacks: Pack[] = [];
  editingPack: Pack | null = null;
  packForm: FormGroup;

  searchQuery: string = '';
  statusFilter: string = '';
  sortBy: string = 'newest';
  categoryFilter: string = '';

  stats: Stats = {
    totalPacks: 0,
    packsChange: 12,
    totalPilgrims: 0,
    pilgrimsChange: 8,
    activePilgrims: 0,
    pendingRequests: 0,
    pendingChange: -5,
    urgentRequests: 3,
    monthlyRevenue: 0,
    revenueChange: 15,
    demandesSurMesure: 0
  };
  groupes: any[] = [];
  showGroupModal: boolean = false;
  editingGroupe: any = null;
  groupForm: FormGroup;
  pendingReservations: PendingReservation[] = [];
  loadingReservations: boolean = false;
  showPendingReservationsModal: boolean = false;

  demandesPersonnalisees: DemandePersonnalisee[] = [];
  loadingDemandes: boolean = false;
  showDemandesPersonnaliseesModal: boolean = false;

  pilgrimsList: any[] = [];
  showPilgrimsModal: boolean = false;
  pilgrimsWithNotifs: any[] = [];

  private subscriptions: Subscription = new Subscription();
  private isAlive: boolean = true;
  private isModalOpen: boolean = false; // AJOUTÉ pour suivre l'état d'un modal ouvert

  constructor(
    private fb: FormBuilder,
    private modalController: ModalController,
    private authService: AuthService,
    private packService: PackService,
    private reservationService: ReservationService,
    private demandeService: DemandePersonnaliseeService,
    private documentService: DocumentService,
    private notificationsService: NotificationsService,
    private messageService: MessageService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private http: HttpClient,
    private groupService: GroupService,
    private router: Router
  ) {
    this.packForm = this.fb.group({
      titre: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(20)]],
      prix: ['', [Validators.required, Validators.min(100)]],
      duree: ['', [Validators.required, Validators.min(1)]],
      category: ['eco', Validators.required],
      disponible: [true],
      hotelMakkah: ['standard', Validators.required],
      hotelMedina: ['standard', Validators.required],
      typeChambre: ['double', Validators.required],
      transport: ['Avion économique', Validators.required],
      assurance: [false],
      transport_local: [false],
      guide_prive: [false],
      repas_inclus: [false],
      zamzam: [false]
    });
    this.groupForm = this.fb.group({
      pack_id: ['', Validators.required],
      nom_groupe: ['', Validators.required],
      date_depart: [''],
      nb_max_pelerins: [20, [Validators.min(1), Validators.max(100)]]
    });
  }

  ngOnInit() {
    if (!this.checkUserRole()) return;
    this.loadUserData();
    this.loadPacks();
    this.loadPendingReservations();
    this.loadConfirmedReservations();
    this.loadDemandesPersonnalisees();
    this.loadPilgrimsStats();
    this.loadPilgrimsWithNotifications();
    this.loadUnreadMessages();
    this.loadUnreadNotificationsCount();
    this.loadGroupes();
    this.startAutoRefresh();
    this.subscriptions.add(
      interval(60000).subscribe(() => {
        this.currentDate = new Date();
      })
    );
  }

  ionViewWillEnter() {
    console.log('🔄 AgentDashboard - recharge complète des données');
    this.loadUserData();
    this.loadPacks();
    this.loadGroupes();
    this.loadPendingReservations();
    this.loadConfirmedReservations();
    this.loadDemandesPersonnalisees();
    this.loadPilgrimsStats();
    this.loadUnreadMessages();
    this.loadUnreadNotificationsCount();
    this.loadPilgrimsWithNotifications();
  }

  // === GROUPES ===
  loadGroupes() {
    this.groupes = [];
    this.groupService.getGroupes().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.groupes = res.data;
          console.log(`👥 Groupes chargés : ${this.groupes.length}`);
        }
      },
      error: (err) => console.error('Erreur chargement groupes', err)
    });
  }
 private openBlobInNewTab(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const newWindow = window.open(url, '_blank');
  if (!newWindow) {
    // Si le popup est bloqué, on télécharge le fichier
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  } else {
    // Libérer l'URL après un court délai
    setTimeout(() => window.URL.revokeObjectURL(url), 100);
  }
}
  openCreateGroupeModal() {
    this.isModalOpen = true;
    this.editingGroupe = null;
    this.groupForm.reset({
      pack_id: '',
      nom_groupe: '',
      date_depart: '',
      nb_max_pelerins: 20
    });
    this.showGroupModal = true;
  }

  editGroupe(groupe: any) {
    this.isModalOpen = true;
    this.editingGroupe = groupe;
    this.groupForm.patchValue({
      pack_id: groupe.pack_id,
      nom_groupe: groupe.nom_groupe,
      date_depart: groupe.date_depart ? new Date(groupe.date_depart).toISOString().split('T')[0] : '',
      nb_max_pelerins: groupe.nb_max_pelerins
    });
    this.showGroupModal = true;
  }

  async saveGroupe() {
    if (this.groupForm.invalid) {
      this.showAlert('Erreur', 'Veuillez remplir tous les champs requis');
      return;
    }
    const loading = await this.loadingCtrl.create({ message: this.editingGroupe ? 'Mise à jour...' : 'Création...' });
    await loading.present();
    try {
      if (this.editingGroupe) {
        await this.groupService.updateGroupe(this.editingGroupe.id, this.groupForm.value).toPromise();
      } else {
        await this.groupService.createGroupe(this.groupForm.value).toPromise();
      }
      loading.dismiss();
      this.showGroupModal = false;
      this.isModalOpen = false;
      this.loadGroupes();
      this.showAlert('Succès', this.editingGroupe ? 'Groupe mis à jour' : 'Groupe créé');
    } catch (error) {
      loading.dismiss();
      this.showAlert('Erreur', 'Échec de l\'opération');
    }
  }

  closeGroupModal() {
    this.showGroupModal = false;
    this.isModalOpen = false;
  }

  viewGroupeDetails(groupe: any) {
    this.isModalOpen = true;
    this.selectedGroupe = groupe;
    this.showGroupeDetailsModal = true;
    document.body.style.overflow = 'hidden';
  }

  closeGroupeDetailsModal() {
    this.isModalOpen = false;
    this.showGroupeDetailsModal = false;
    this.selectedGroupe = null;
    document.body.style.overflow = '';
  }

  async deleteGroupe(groupe: any) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmer',
      message: `Supprimer le groupe "${groupe.nom_groupe}" ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          handler: async () => {
            const loading = await this.loadingCtrl.create({ message: 'Suppression...' });
            await loading.present();
            try {
              await this.groupService.deleteGroupe(groupe.id).toPromise();
              loading.dismiss();
              this.showAlert('Succès', 'Groupe supprimé');
              this.loadGroupes();
            } catch (error: any) {
              loading.dismiss();
              this.showAlert('Erreur', error.error?.message || 'Échec de la suppression');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  ngOnDestroy() {
    this.isAlive = false;
    this.subscriptions.unsubscribe();
  }

  private startAutoRefresh() {
    this.subscriptions.add(
      interval(30000).pipe(takeWhile(() => this.isAlive && !this.isModalOpen)).subscribe(() => {
        this.refreshData();
      })
    );
  }

  private refreshData() {
    // Ne pas rafraîchir si un modal est ouvert
    if (this.isModalOpen) {
      console.log('⏸️ Rafraîchissement suspendu : modal ouvert');
      return;
    }
    this.loadPendingReservations();
    this.loadConfirmedReservations();
    this.loadDemandesPersonnalisees();
    this.loadPilgrimsStats();
    this.loadUnreadMessages();
    this.loadUnreadNotificationsCount();
  }

  // ============ CHARGEMENT DES DONNÉES ============
  loadUserData() {
    const userStr = localStorage.getItem('user');
    let user = null;
    if (userStr) {
      try {
        user = JSON.parse(userStr);
      } catch(e) {}
    }
    if (!user) {
      user = this.authService.getCurrentUser();
    }
    if (user) {
      this.userPrenom = user.prenom || '';
      this.userNom = user.nom || '';
      this.userName = user.prenom && user.nom ? `${user.prenom} ${user.nom}` : (user.nom || 'Agent');
      this.userEmail = user.email || '';
      this.userTelephone = user.telephone || '';
      this.userAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(this.userName)}&background=0A5C36&color=fff&size=128`;
      console.log('👤 Utilisateur chargé :', this.userName);
    } else {
      console.warn('Aucun utilisateur trouvé');
    }
  }

  loadUnreadNotificationsCount() {
    this.notificationsService.getUnreadCount().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.unreadNotificationsCount = res.count;
          console.log('🔔 Notifications non lues:', this.unreadNotificationsCount);
        }
      },
      error: (err) => {
        console.error('Erreur chargement notifications:', err);
      }
    });
  }

  viewNotifications() {
    this.router.navigate(['/notifications']);
  }

  loadUnreadMessages() {
    this.messageService.getUnreadCount().subscribe({
      next: (res: any) => {
        if (res.success) {
          this.unreadMessagesCount = res.count;
          console.log('📩 Messages non lus agent:', this.unreadMessagesCount);
        }
      },
      error: (err) => {
        console.error('Erreur chargement messages non lus:', err);
      }
    });
  }

  openMessages() {
    this.router.navigate(['/agent-messages']);
  }

  async loadPacks() {
    this.packs = [];
    this.filteredPacks = [];

    const loading = await this.loadingCtrl.create({ message: 'Chargement des packs...' });
    await loading.present();
    this.subscriptions.add(
      this.packService.getPacks().subscribe({
        next: (response: any) => {
          loading.dismiss();
          this.packs = response?.data || response || [];
          this.filteredPacks = [...this.packs];
          this.calculateStats();
          console.log(`📦 Packs chargés : ${this.packs.length}`);
        },
        error: () => {
          loading.dismiss();
          this.packs = this.getDemoPacks();
          this.filteredPacks = [...this.packs];
          this.calculateStats();
        }
      })
    );
  }

  // Récupère les réservations en attente
  loadPendingReservations() {
    this.loadingReservations = true;
    this.subscriptions.add(
      this.reservationService.getPendingReservations().subscribe({
        next: (response: any) => {
          this.loadingReservations = false;
          const reservations = response?.data || [];
          this.pendingReservations = reservations.filter((r: any) => r.status === 'en_attente');
          console.log(`📊 Réservations en attente: ${this.pendingReservations.length}`);
          this.updateStats();
          this.buildPilgrimsList();
        },
        error: (err: any) => {
          this.loadingReservations = false;
          console.error('❌ Erreur chargement demandes:', err);
          this.pendingReservations = [];
          this.buildPilgrimsList();
        }
      })
    );
  }

  // Récupère les réservations confirmées
  loadConfirmedReservations() {
    this.reservationService.getConfirmedReservations().subscribe({
      next: (response: any) => {
        this.confirmedReservations = response?.data || [];
        console.log(`📊 Réservations confirmées: ${this.confirmedReservations.length}`);
        this.buildPilgrimsList();
      },
      error: (err) => console.error('Erreur chargement réservations confirmées', err)
    });
  }

  loadDemandesPersonnalisees() {
    this.loadingDemandes = true;
    console.log('📡 Chargement des demandes personnalisées...');
    this.subscriptions.add(
      this.demandeService.getAgentDemandes().subscribe({
        next: (response: any) => {
          this.loadingDemandes = false;
          console.log('✅ Réponse getAgentDemandes:', response);
          if (response && response.success === true && response.data) {
            const demandesData = Array.isArray(response.data) ? response.data : [];
            this.demandesPersonnalisees = demandesData.map((demande: any) => ({
              id: demande.id,
              user_id: demande.user_id,
              nom: demande.nom || '',
              prenom: demande.prenom || '',
              email: demande.email || '',
              telephone: demande.telephone || '',
              pack_titre: demande.pack_titre || 'Demande personnalisée',
              pack_prix: demande.pack_prix || 0,
              pack_duree: demande.pack_duree || 10,
              prix_total: demande.prix_total || 0,
              mode_paiement: demande.mode_paiement || 'Non spécifié',
              date_depart: demande.date_depart,
              date_retour: demande.date_retour,
              ville_depart: demande.ville_depart,
              type_chambre: demande.type_chambre || 'Double',
              nombre_personnes: demande.nombre_personnes || 1,
              statut: demande.statut || 'en_attente',
              created_at: demande.created_at,
              demandes_speciales: demande.demandes_speciales,
              notes_pelerin: demande.notes_pelerin,
              code_reservation: demande.code_reservation,
              hotel_makkah: demande.hotel_makkah,
              hotel_medina: demande.hotel_medina,
              assurance: demande.assurance || false,
              visa: demande.visa || false,
              transport_local: demande.transport_local || false,
              guide_prive: demande.guide_prive || false,
              repas_inclus: demande.repas_inclus || false,
              zamzam: demande.zamzam || false
            }));
            console.log(`✅ ${this.demandesPersonnalisees.length} demande(s) personnalisée(s) chargée(s)`);
          } else {
            console.warn('⚠️ Structure de réponse inattendue:', response);
            this.demandesPersonnalisees = [];
          }
          this.updateStats();
          this.buildPilgrimsList();
        },
        error: (err: any) => {
          this.loadingDemandes = false;
          console.error('❌ Erreur détaillée:', err);
          this.demandesPersonnalisees = [];
          this.updateStats();
          this.buildPilgrimsList();
        }
      })
    );
  }

  // Construit la liste des pèlerins à partir des données locales
  buildPilgrimsList() {
    const allPilgrimsMap = new Map<number, any>();

    const addPilgrim = (source: any[], type: 'reservation' | 'demande') => {
      source.forEach(item => {
        if (!item.user_id) return;
        if (allPilgrimsMap.has(item.user_id)) {
          const existing = allPilgrimsMap.get(item.user_id);
          existing.reservations_count += 1;
          existing.total_personnes += (item.nombre_personnes || 1);
          existing.reservations.push({
            id: item.id,
            pack_titre: type === 'reservation' ? `Pack #${item.pack_id}` : (item.pack_titre || 'Demande personnalisée'),
            code: item.code_reservation || item.id,
            statut: item.status || item.statut,
            prix_total: item.prix_total,
            nombre_personnes: item.nombre_personnes || 1
          });
        } else {
          allPilgrimsMap.set(item.user_id, {
            id: item.user_id,
            prenom: type === 'reservation' ? (item.client_name?.split(' ')[0] || '') : (item.prenom || ''),
            nom: type === 'reservation' ? (item.client_name?.split(' ').slice(1).join(' ') || '') : (item.nom || ''),
            email: item.client_email || item.email,
            telephone: item.telephone,
            reservations_count: 1,
            total_personnes: item.nombre_personnes || 1,
            reservations: [{
              id: item.id,
              pack_titre: type === 'reservation' ? `Pack #${item.pack_id}` : (item.pack_titre || 'Demande personnalisée'),
              code: item.code_reservation || item.id,
              statut: item.status || item.statut,
              prix_total: item.prix_total,
              nombre_personnes: item.nombre_personnes || 1
            }]
          });
        }
      });
    };

    addPilgrim(this.pendingReservations, 'reservation');
    addPilgrim(this.confirmedReservations, 'reservation');
    addPilgrim(this.demandesPersonnalisees, 'demande');

    this.pilgrimsList = Array.from(allPilgrimsMap.values());
    console.log(`📋 Liste des pèlerins construite : ${this.pilgrimsList.length} entrées`);

    this.stats.totalPilgrims = this.pilgrimsList.length;
  }

  // ============ STATISTIQUES ============
  calculateStats() {
    this.stats.totalPacks = this.packs.length;
    this.stats.monthlyRevenue = this.packs.filter(p => p.disponible).reduce((sum, p) => sum + (p.prix * (p.reservations || 0)), 0);
    this.updateStats();
  }

  updateStats() {
    this.stats.pendingRequests = this.pendingReservations.length;
    this.stats.demandesSurMesure = this.demandesPersonnalisees.length;
    this.stats.totalPacks = this.packs.length;
    console.log(`📊 Stats mises à jour: en attente=${this.stats.pendingRequests}, sur mesure=${this.stats.demandesSurMesure}, total packs=${this.stats.totalPacks}, total pèlerins=${this.stats.totalPilgrims}`);
  }

  loadPilgrimsStats() {
    const token = localStorage.getItem('token');
    if (!token) return;
    const headers = { 'Authorization': `Bearer ${token}` };
    this.subscriptions.add(
      this.http.get(`${environment.apiUrl}/agent/pilgrims-stats`, { headers }).subscribe({
        next: (res: any) => {
          if (res.success) {
            this.stats.monthlyRevenue = res.total_revenu || 0;
            console.log(`📊 Revenus mensuels: ${this.stats.monthlyRevenue} TND`);
          }
        },
        error: (err) => console.error('Erreur API stats:', err)
      })
    );
  }

  private getCustomReservationsCount(userId: number): number {
    return this.demandesPersonnalisees.filter(d => d.user_id === userId).length;
  }

  getActivePacks(): number {
    return this.packs.filter(p => p.disponible).length;
  }

  getAveragePrice(): number {
    const active = this.packs.filter(p => p.disponible);
    if (active.length === 0) return 0;
    return active.reduce((sum, p) => sum + p.prix, 0) / active.length;
  }

  getUrgentRequests(): number {
    return this.pendingReservations.filter(r => {
      const date = new Date(r.created_at);
      const daysSince = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
      return daysSince > 3;
    }).length;
  }

  hasReservationOptions(reservation: PendingReservation): boolean {
    return !!(reservation.assurance || reservation.visa || reservation.transport_local || reservation.guide_prive);
  }

  hasDemandeOptions(demande: DemandePersonnalisee): boolean {
    return !!(demande.assurance || demande.visa || demande.transport_local || demande.guide_prive || demande.repas_inclus || demande.zamzam);
  }

  getStatutLabel(statut: string): string {
    const labels: { [key: string]: string } = {
      en_attente: 'En attente',
      traitee: 'Traitée',
      convertie: 'Convertie',
      refusee: 'Refusée',
      validee: 'Validée',
      confirmee: 'Confirmée',
      annulee: 'Annulée'
    };
    return labels[statut] || statut;
  }

  getStatusColor(statut: string): string {
    switch (statut) {
      case 'actif': return 'success';
      case 'complet': return 'warning';
      case 'ferme': return 'danger';
      default: return 'medium';
    }
  }

  getHotelLabel(level: string): string {
    const labels: { [key: string]: string } = {
      standard: '⭐ Standard (500m-1km)',
      confort: '⭐⭐ Confort (300-500m)',
      premium: '⭐⭐⭐ Premium (moins de 300m)',
      luxe: '⭐⭐⭐⭐ Luxe (moins de 100m)'
    };
    return labels[level] || level;
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'N/A';
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
      return 'N/A';
    }
  }

  // ============ OUVERTURE DES MODALS ============
  openPendingReservations() {
    this.isModalOpen = true;
    this.showPendingReservationsModal = true;
    this.loadPendingReservations();
  }

  closePendingReservationsModal() {
    this.isModalOpen = false;
    this.showPendingReservationsModal = false;
  }

  openDemandesPersonnalisees() {
    this.isModalOpen = true;
    console.log('🔍 Ouverture modal demandes personnalisées');
    this.showDemandesPersonnaliseesModal = true;
    this.loadDemandesPersonnalisees();
  }

  closeDemandesPersonnaliseesModal() {
    this.isModalOpen = false;
    this.showDemandesPersonnaliseesModal = false;
  }

  refreshPendingReservations(): void {
    this.loadPendingReservations();
    this.showAlert('Succès', 'Liste actualisée');
  }

  refreshDemandesSurMesure(): void {
    this.loadDemandesPersonnalisees();
    this.showAlert('Succès', 'Liste actualisée');
  }

  // ============ ACTIONS SUR LES DEMANDES ============
  async accepterDemande(demande: DemandePersonnalisee): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Accepter la demande',
      message: `Voulez-vous accepter la demande de ${demande.prenom} ${demande.nom} ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Accepter',
          handler: async () => {
            const loading = await this.loadingCtrl.create({ message: 'Traitement...' });
            await loading.present();
            try {
              await this.demandeService.processDemande(demande.id, 'traitee').toPromise();
              this.demandesPersonnalisees = this.demandesPersonnalisees.filter(d => d.id !== demande.id);
              this.updateStats();
              this.buildPilgrimsList();
              this.loadUnreadNotificationsCount();
              await loading.dismiss();
              this.showAlert('Succès', `Demande acceptée. Une notification a été envoyée au pèlerin.`);
              if (this.showDemandesPersonnaliseesModal) {
                this.closeDemandesPersonnaliseesModal();
                setTimeout(() => this.openDemandesPersonnalisees(), 300);
              }
            } catch (error: any) {
              await loading.dismiss();
              this.showAlert('Erreur', error?.message || 'Échec de l\'acceptation');
            }
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async refuserDemande(demande: DemandePersonnalisee): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Refuser la demande',
      message: `Voulez-vous refuser la demande de ${demande.prenom} ${demande.nom} ?`,
      inputs: [{ name: 'motif', type: 'textarea', placeholder: 'Motif du refus (optionnel)' }],
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Refuser',
          handler: async (data) => {
            const loading = await this.loadingCtrl.create({ message: 'Traitement...' });
            await loading.present();
            try {
              await this.demandeService.processDemande(demande.id, 'refusee', data.motif).toPromise();
              this.demandesPersonnalisees = this.demandesPersonnalisees.filter(d => d.id !== demande.id);
              this.updateStats();
              this.buildPilgrimsList();
              this.loadUnreadNotificationsCount();
              await loading.dismiss();
              this.showAlert('Succès', `Demande refusée. Une notification a été envoyée au pèlerin.`);
              if (this.showDemandesPersonnaliseesModal) {
                this.closeDemandesPersonnaliseesModal();
                setTimeout(() => this.openDemandesPersonnalisees(), 300);
              }
            } catch (error: any) {
              await loading.dismiss();
              this.showAlert('Erreur', error?.message || 'Échec du refus');
            }
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async acceptReservation(reservation: PendingReservation): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Confirmer la réservation',
      message: `Êtes-vous sûr de vouloir accepter la réservation de ${reservation.client_name} ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Accepter',
          handler: async () => {
            const loading = await this.loadingCtrl.create({ message: 'Traitement...' });
            await loading.present();
            try {
              await this.reservationService.processReservation(reservation.id, 'confirmee').toPromise();
              this.pendingReservations = this.pendingReservations.filter(r => r.id !== reservation.id);
              this.loadConfirmedReservations();
              this.updateStats();
              this.buildPilgrimsList();
              this.loadUnreadNotificationsCount();
              await loading.dismiss();
              this.showAlert('Succès', 'Réservation confirmée');
              if (this.showPendingReservationsModal) {
                this.closePendingReservationsModal();
                setTimeout(() => this.openPendingReservations(), 300);
              }
            } catch (error) {
              await loading.dismiss();
              this.showAlert('Erreur', 'Échec de la confirmation');
            }
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  async refuseReservation(reservation: PendingReservation): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Refuser la réservation',
      message: `Êtes-vous sûr de vouloir refuser la réservation de ${reservation.client_name} ?`,
      inputs: [{ name: 'motif', type: 'textarea', placeholder: 'Motif du refus' }],
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Refuser',
          handler: async () => {
            const loading = await this.loadingCtrl.create({ message: 'Traitement...' });
            await loading.present();
            try {
              await this.reservationService.processReservation(reservation.id, 'annulee').toPromise();
              this.pendingReservations = this.pendingReservations.filter(r => r.id !== reservation.id);
              this.updateStats();
              this.buildPilgrimsList();
              this.loadUnreadNotificationsCount();
              await loading.dismiss();
              this.showAlert('Succès', 'Réservation refusée');
              if (this.showPendingReservationsModal) {
                this.closePendingReservationsModal();
                setTimeout(() => this.openPendingReservations(), 300);
              }
            } catch (error) {
              await loading.dismiss();
              this.showAlert('Erreur', 'Échec du refus');
            }
            return true;
          }
        }
      ]
    });
    await alert.present();
  }

  saveNote(reservationId: number, note: string): void {
    if (!note || note.trim() === '') {
      this.showAlert('Erreur', 'Veuillez saisir une note');
      return;
    }
    this.showAlert('Succès', 'Note enregistrée');
  }

  saveDemandeNote(demandeId: number, note: string): void {
    if (!note || note.trim() === '') {
      this.showAlert('Erreur', 'Veuillez saisir une note');
      return;
    }
    this.showAlert('Succès', 'Note enregistrée');
  }

 // ... tout le reste du fichier est inchangé sauf les deux méthodes requestDocuments et requestDocumentsForDemande
async requestDocumentsForDemande(demande: DemandePersonnalisee) {
  const alert = await this.alertCtrl.create({
    header: 'Documents manquants',
    message: `Sélectionnez les documents à demander pour ${demande.prenom} ${demande.nom}`,
    inputs: [
      { name: 'passeport', type: 'checkbox', label: '📄 Passeport', value: 'passeport' },
      { name: 'photo', type: 'checkbox', label: '🖼️ Photo d\'identité', value: 'photo' },
      { name: 'visa', type: 'checkbox', label: '🛂 Visa', value: 'visa' },
      { name: 'certificat_medical', type: 'checkbox', label: '🏥 Certificat médical', value: 'certificat_medical' },
      { name: 'assurance', type: 'checkbox', label: '🛡️ Attestation d\'assurance', value: 'assurance' }
    ],
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Envoyer la demande',
        handler: async (selected) => {
          if (selected && selected.length > 0) {
            const loading = await this.loadingCtrl.create({ message: 'Envoi de la demande...' });
            await loading.present();
            try {
              await this.demandeService.requestMissingDocuments(demande.id, selected).toPromise();

              const docsNames: any = {
                passeport: '📄 Passeport',
                photo: '🖼️ Photo d\'identité',
                visa: '🛂 Visa',
                certificat_medical: '🏥 Certificat médical',
                assurance: '🛡️ Attestation d\'assurance'
              };
              const docsList = selected.map((d: string) => docsNames[d] || d).join(', ');

              const uploadUrl = `${window.location.origin}/pelerin-dashboard?upload=true&demande=${demande.id}`;
              const notificationMessage = `📎 **Documents manquants pour votre demande personnalisée**\n\n` +
                `**Référence:** #${demande.code_reservation || demande.id}\n\n` +
                `**Documents requis:**\n${docsList}\n\n` +
                `🔗 **Pour télécharger vos documents, cliquez ici:**\n${uploadUrl}\n\n` +
                `⚠️ *Veuillez fournir ces documents dans les plus brefs délais pour le traitement de votre demande.*`;

              await this.notificationsService.sendNotification(demande.user_id, 'user', notificationMessage).toPromise();

              await loading.dismiss();
              this.showAlert('Succès', `Demande de documents envoyée à ${demande.prenom} ${demande.nom} avec lien pour upload`);
            } catch (error: any) {
              await loading.dismiss();
              console.error('❌ Erreur:', error);
              this.showAlert('Erreur', error?.message || 'Échec de l\'envoi');
            }
            return true;
          } else {
            this.showAlert('Erreur', 'Sélectionnez au moins un document');
            return false;
          }
        }
      }
    ]
  });
  await alert.present();
}

  async requestDocuments(reservation: PendingReservation) {
  const alert = await this.alertCtrl.create({
    header: 'Documents manquants',
    message: `Sélectionnez les documents manquants pour ${reservation.client_name}`,
    inputs: [
      { name: 'passeport', type: 'checkbox', label: '📄 Passeport', value: 'passeport' },
      { name: 'photo', type: 'checkbox', label: '🖼️ Photo d\'identité', value: 'photo' },
      { name: 'visa', type: 'checkbox', label: '🛂 Visa', value: 'visa' },
      { name: 'certificat_medical', type: 'checkbox', label: '🏥 Certificat médical', value: 'certificat_medical' },
      { name: 'assurance', type: 'checkbox', label: '🛡️ Attestation d\'assurance', value: 'assurance' }
    ],
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      {
        text: 'Envoyer',
        handler: async (selected) => {
          if (selected && selected.length > 0) {
            const loading = await this.loadingCtrl.create({ message: 'Envoi de la demande...' });
            await loading.present();
            try {
              await this.reservationService.requestMissingDocuments(reservation.id, selected).toPromise();

              // Construire la liste lisible des documents
              const docsNames: any = {
                passeport: '📄 Passeport',
                photo: '🖼️ Photo d\'identité',
                visa: '🛂 Visa',
                certificat_medical: '🏥 Certificat médical',
                assurance: '🛡️ Attestation d\'assurance'
              };
              const docsList = selected.map((d: string) => docsNames[d] || d).join(', ');

              const uploadUrl = `${window.location.origin}/pelerin-dashboard?upload=true&reservation=${reservation.id}`;
              const message = `📎 **Documents manquants pour votre réservation**\n\n` +
                `**Référence:** #${reservation.id}\n\n` +
                `**Documents requis:** ${docsList}\n\n` +
                `🔗 **Pour télécharger vos documents, cliquez ici:**\n${uploadUrl}\n\n` +
                `⚠️ Veuillez fournir ces documents dans les plus brefs délais.`;

              await this.notificationsService.sendNotification(reservation.user_id || 0, 'user', message).toPromise();

              await loading.dismiss();
              this.showAlert('Succès', 'Demande de documents envoyée au pèlerin avec lien pour upload');
            } catch (error) {
              await loading.dismiss();
              this.showAlert('Erreur', 'Échec de l\'envoi');
            }
            return true;
          } else {
            this.showAlert('Erreur', 'Sélectionnez au moins un document');
            return false;
          }
        }
      }
    ]
  });
  await alert.present();
}
async openDocument(reservationId: number, documentType: string): Promise<void> {
  const loading = await this.loadingCtrl.create({ message: 'Ouverture du document...' });
  await loading.present();

  this.subscriptions.add(
    this.documentService.getReservationDocument(reservationId, documentType).subscribe({
      next: (response: any) => {
        const documentId = response?.data?.id;
        if (!documentId) {
          loading.dismiss();
          this.showAlert('Erreur', 'Document introuvable');
          return;
        }

        this.documentService.openReservationDocument(documentId).subscribe({
          next: (blob: Blob) => {
            loading.dismiss();
            const filename = response.data.original_name || `${documentType}.pdf`;
            this.openBlobInNewTab(blob, filename);
          },
          error: (err: any) => {
            loading.dismiss();
            console.error('Erreur ouverture fichier:', err);
            this.showAlert('Erreur', 'Impossible d\'ouvrir le document');
          }
        });
      },
      error: (err: any) => {
        loading.dismiss();
        console.error('Erreur récupération document:', err);
        this.showAlert('Erreur', 'Document non trouvé');
      }
    })
  );
}

  async openDemandeDocument(demandeId: number, documentType: string): Promise<void> {
  const loading = await this.loadingCtrl.create({ message: 'Ouverture du document...' });
  await loading.present();

  this.subscriptions.add(
    this.documentService.getDemandeDocument(demandeId, documentType).subscribe({
      next: (response: any) => {
        const documentId = response?.data?.id;
        if (!documentId) {
          loading.dismiss();
          this.showAlert('Erreur', 'Document introuvable');
          return;
        }

        this.documentService.openDemandeDocument(documentId).subscribe({
          next: (blob: Blob) => {
            loading.dismiss();
            const filename = response.data.original_name || `${documentType}.pdf`;
            this.openBlobInNewTab(blob, filename);
          },
          error: (err: any) => {
            loading.dismiss();
            console.error('Erreur ouverture fichier:', err);
            this.showAlert('Erreur', 'Impossible d\'ouvrir le document');
          }
        });
      },
      error: (err: any) => {
        loading.dismiss();
        console.error('Erreur récupération document:', err);
        this.showAlert('Erreur', 'Document non trouvé');
      }
    })
  );
}

  getDemandeAdditionalDocuments(demande: DemandePersonnalisee): any[] {
    const docs = [];
    if (demande.assurance) {
      docs.push({ nom: "Contrat d'assurance", type: 'assurance', icon: 'shield-checkmark-outline', description: "Document d'assurance", statut: 'Reçu' });
    }
    if (demande.repas_inclus) {
      docs.push({ nom: 'Menu personnalisé', type: 'repas', icon: 'restaurant-outline', description: 'Préférences alimentaires', statut: 'Reçu' });
    }
    return docs;
  }

  async contactClient(reservation: PendingReservation): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Contacter le client',
      message: `Comment souhaitez-vous contacter ${reservation.client_name} ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Email', handler: () => { window.location.href = `mailto:${reservation.client_email}`; return true; } },
        { text: 'Téléphone', handler: () => { if (reservation.telephone) window.location.href = `tel:${reservation.telephone}`; else this.showAlert('Erreur', 'Numéro non disponible'); return true; } }
      ]
    });
    await alert.present();
  }

  async contactClientDemande(demande: DemandePersonnalisee): Promise<void> {
    const clientName = `${demande.prenom || ''} ${demande.nom || ''}`.trim() || 'Client';
    const alert = await this.alertCtrl.create({
      header: 'Contacter le client',
      message: `Comment souhaitez-vous contacter ${clientName} ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Email', handler: () => { if (demande.email) window.location.href = `mailto:${demande.email}`; else this.showAlert('Erreur', 'Email non disponible'); return true; } },
        { text: 'Téléphone', handler: () => { if (demande.telephone) window.location.href = `tel:${demande.telephone}`; else this.showAlert('Erreur', 'Numéro non disponible'); return true; } }
      ]
    });
    await alert.present();
  }

  openCreatePack() {
    this.isModalOpen = true;
    this.editingPack = null;
    this.packForm.reset({
      titre: '', description: '', prix: '', duree: '10', category: 'eco', disponible: true,
      hotelMakkah: 'standard', hotelMedina: 'standard', typeChambre: 'double',
      transport: 'Avion économique', assurance: false, transport_local: false,
      guide_prive: false, repas_inclus: false, zamzam: false
    });
    this.showPackModal = true;
  }

  editPack(pack: Pack) {
    this.isModalOpen = true;
    this.editingPack = pack;
    this.packForm.patchValue({
      titre: pack.titre,
      description: pack.description,
      prix: pack.prix,
      duree: pack.duree,
      category: pack.category || 'eco',
      disponible: pack.disponible,
      hotelMakkah: pack.hotel_makkah || 'standard',
      hotelMedina: pack.hotel_medina || 'standard',
      typeChambre: pack.type_chambre || 'double',
      transport: pack.transport
    });
    this.showPackModal = true;
  }

  async savePack() {
    if (this.packForm.invalid) {
      this.showAlert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }
    const loading = await this.loadingCtrl.create({ message: this.editingPack ? 'Mise à jour...' : 'Création...' });
    await loading.present();
    const formValue = this.packForm.value;
    const servicesList = [];
    if (formValue.assurance) servicesList.push('• Assurance voyage');
    if (formValue.transport_local) servicesList.push('• Transport local');
    if (formValue.guide_prive) servicesList.push('• Guide privé');
    if (formValue.repas_inclus) servicesList.push('• Repas inclus');
    if (formValue.zamzam) servicesList.push('• Eau Zamzam');
    const packData = {
      titre: formValue.titre,
      description: formValue.description,
      prix: formValue.prix,
      duree: formValue.duree,
      category: formValue.category,
      disponible: formValue.disponible,
      hotel: `${this.getHotelLabel(formValue.hotelMakkah)} / ${this.getHotelLabel(formValue.hotelMedina)}`,
      transport: formValue.transport,
      services: servicesList.join('\n'),
      hotel_makkah: formValue.hotelMakkah,
      hotel_medina: formValue.hotelMedina,
      type_chambre: formValue.typeChambre,
      assurance: formValue.assurance,
      transport_local: formValue.transport_local,
      guide_prive: formValue.guide_prive,
      repas_inclus: formValue.repas_inclus,
      zamzam: formValue.zamzam
    };
    try {
      if (this.editingPack) {
        await this.packService.updatePack(this.editingPack.id, packData).toPromise();
      } else {
        await this.packService.addPack(packData).toPromise();
      }
      loading.dismiss();
      this.closeModal();
      this.loadPacks();
      this.showAlert('Succès', this.editingPack ? 'Pack mis à jour' : 'Pack créé');
    } catch (error: any) {
      loading.dismiss();
      this.showAlert('Erreur', error?.message || 'Une erreur est survenue');
    }
  }

  async deletePack(pack: Pack) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmer',
      message: `Supprimer "${pack.titre}" ?`,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Supprimer',
          handler: async () => {
            const loading = await this.loadingCtrl.create({ message: 'Suppression...' });
            await loading.present();
            try {
              await this.packService.deletePack(pack.id).toPromise();
              loading.dismiss();
              this.showAlert('Succès', 'Pack supprimé');
              this.loadPacks();
            } catch (error) {
              loading.dismiss();
              this.showAlert('Erreur', 'Échec de la suppression');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async viewPack(pack: Pack) {
    const modal = await this.modalController.create({
      component: PackDetailsModalComponent,
      componentProps: { pack: pack },
      cssClass: 'pack-details-modal'
    });
    modal.onDidDismiss().then((result) => {
      if (result.data === 'edit') this.editPack(pack);
    });
    await modal.present();
  }

  closeModal() {
    this.showPackModal = false;
    this.isModalOpen = false;
    this.editingPack = null;
  }

  toggleService(serviceName: string): void {
    const control = this.packForm.get(serviceName);
    if (control) control.setValue(!control.value);
  }

  loadPilgrimsWithNotifications() {
    this.subscriptions.add(
      this.notificationsService.getPilgrimsWithNotifications().subscribe({
        next: (res: any) => {
          if (res.success) {
            this.pilgrimsWithNotifs = res.data;
          }
        },
        error: () => {}
      })
    );
  }

  openPilgrimsModal() {
    this.isModalOpen = true;
    this.showPilgrimsModal = true;
  }
  closePilgrimsModal() {
    this.isModalOpen = false;
    this.showPilgrimsModal = false;
  }

  async sendNotificationToPilgrim(pilgrim: any, event?: Event) {
    if (event) event.stopPropagation();
    const pilgrimId = pilgrim.user_id || pilgrim.id;
    const alert = await this.alertCtrl.create({
      header: `Envoyer à ${pilgrim.prenom || pilgrim.name || 'Pèlerin'}`,
      inputs: [{ name: 'message', type: 'textarea', placeholder: 'Votre message...' }],
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Envoyer', handler: (data) => {
          if (data.message?.trim()) {
            this.notificationsService.sendNotification(pilgrimId, 'user', data.message).subscribe({
              next: () => this.showAlert('Succès', 'Notification envoyée'),
              error: () => this.showAlert('Erreur', 'Échec de l\'envoi')
            });
          } else { this.showAlert('Erreur', 'Message vide'); return false; }
          return true;
        }}
      ]
    });
    await alert.present();
  }

  async viewPilgrimNotifications(pilgrim: any, event?: Event) {
    if (event) event.stopPropagation();
    this.router.navigate(['/notifications'], { queryParams: { pilgrimId: pilgrim.user_id || pilgrim.id } });
  }

  openProfileModal() {
    this.isModalOpen = true;
    this.showProfileModal = true;
  }
  closeProfileModal() {
    this.isModalOpen = false;
    this.showProfileModal = false;
  }

  openHelp() { this.router.navigate(['/agent/help']); }
  openContact() { this.router.navigate(['/agent/contact']); }

  checkUserRole(): boolean {
    const role = localStorage.getItem('role');
    const token = localStorage.getItem('token');
    console.log('🔍 AgentDashboard - Vérification rôle:', role);
    console.log('🔍 AgentDashboard - Token existe:', !!token);
    if (!token) {
      console.log('❌ Pas de token, redirection login');
      this.router.navigate(['/login']);
      return false;
    }
    if (role !== 'agent' && role !== 'admin') {
      console.log('❌ Rôle incorrect pour agent dashboard:', role);
      if (role === 'pelerin') {
        this.router.navigate(['/pelerin-dashboard']);
      } else if (role === 'admin') {
        this.router.navigate(['/admin-dashboard']);
      } else {
        this.router.navigate(['/login']);
      }
      return false;
    }
    console.log('✅ Rôle agent validé');
    return true;
  }

  filterPacks() {
    let filtered = [...this.packs];
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(p => p.titre.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (this.statusFilter === 'active') filtered = filtered.filter(p => p.disponible);
    else if (this.statusFilter === 'inactive') filtered = filtered.filter(p => !p.disponible);
    if (this.categoryFilter) filtered = filtered.filter(p => p.category === this.categoryFilter);
    switch (this.sortBy) {
      case 'newest': filtered.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')); break;
      case 'oldest': filtered.sort((a, b) => (a.created_at || '').localeCompare(b.created_at || '')); break;
      case 'price-high': filtered.sort((a, b) => b.prix - a.prix); break;
      case 'price-low': filtered.sort((a, b) => a.prix - b.prix); break;
    }
    this.filteredPacks = filtered;
  }

  onSearchChange() { this.filterPacks(); }
  onStatusChange() { this.filterPacks(); }
  onSortChange() { this.filterPacks(); }
  onCategoryChange() { this.filterPacks(); }

  private getDemoPacks(): Pack[] {
    return [
      { id: 1, titre: 'Omra Premium 2026', description: 'Voyage spirituel complet', prix: 8999, duree: 15, hotel: '⭐⭐⭐⭐ Luxe', transport: 'Avion affaires', services: 'Visa inclus', disponible: true, category: 'premium', created_at: new Date().toISOString() },
      { id: 2, titre: 'Omra Économique', description: 'Pack abordable', prix: 3499, duree: 10, hotel: '⭐ Standard', transport: 'Avion économique', services: 'Visa inclus', disponible: true, category: 'eco', created_at: new Date().toISOString() }
    ];
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }

  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Déconnexion',
      message: 'Voulez-vous vous déconnecter ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Se déconnecter', handler: () => {
          this.packs = [];
          this.filteredPacks = [];
          this.pendingReservations = [];
          this.confirmedReservations = [];
          this.demandesPersonnalisees = [];
          this.groupes = [];
          this.pilgrimsList = [];
          this.userName = '';
          this.userPrenom = '';
          this.userNom = '';
          this.authService.logout();
          localStorage.clear();
          this.router.navigate(['/login']);
          return true;
        }}
      ]
    });
    await alert.present();
  }

  async assignToGroup(reservation: any) {
    const groupesDisponibles = this.groupes.filter(g => g.pack_id === reservation.pack_id && g.statut !== 'ferme');
    if (groupesDisponibles.length === 0) {
      this.showAlert('Info', 'Aucun groupe disponible pour ce pack. Créez-en un d’abord.');
      return;
    }
    const inputs: AlertInput[] = groupesDisponibles.map(g => ({
      type: 'radio',
      label: `${g.nom_groupe} (${g.nb_pelerins_actuels}/${g.nb_max_pelerins})`,
      value: g.id,
      checked: false
    }));
    const alert = await this.alertCtrl.create({
      header: 'Assigner à un groupe',
      inputs: inputs,
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        {
          text: 'Assigner',
          handler: async (data) => {
            if (!data) {
              this.showAlert('Erreur', 'Veuillez sélectionner un groupe.');
              return;
            }
            const loading = await this.loadingCtrl.create({ message: 'Assignation...' });
            await loading.present();
            try {
              await this.groupService.addReservationToGroupe(data, reservation.id).toPromise();
              loading.dismiss();
              this.showAlert('Succès', 'Réservation assignée au groupe.');
              this.loadGroupes();
            } catch (error: any) {
              loading.dismiss();
              const message = error.error?.message || 'Échec de l\'assignation. Vérifiez que le groupe n\'est pas complet.';
              this.showAlert('Erreur', message);
            }
          }
        }
      ]
    });
    await alert.present();
  }
}
