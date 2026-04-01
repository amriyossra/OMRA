import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
export interface ReservationData {
  user_id?: number;
  pack_id: number;
  nom: string;
  prenom: string;
   group_id?: number;
  email: string;
  telephone: string;
  date_naissance?: string;
  lieu_naissance?: string;
  nationalite?: string;
  passeport_numero?: string;
  passeport_expiration?: string;
  adresse?: string;
  code_postal?: string;
  ville?: string;
  pays?: string;
  nombre_personnes: number;
  nombre_chambres: number;
  accompagnants?: any;
  assurance?: boolean;
  visa?: boolean;
  transport_local?: boolean;
  guide_prive?: boolean;
  demandes_speciales?: string;
  type_chambre: string;
  regime_alimentaire?: string;
  regime_alimentaire_autre?: string;
  probleme_sante?: boolean;
  informations_medicales?: string;
  prix_total: number;
  statut_paiement?: string;
  reference_paiement?: string;
  statut?: string;
  date_depart?: string;
  date_retour?: string;
  notes_pelerin?: string;
  code_reservation?: string;
}

export interface Reservation {
  id: number;
  pack_id: number;
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  statut: 'en_attente' | 'validée' | 'refusée' | 'confirmee' | 'annulee';
  created_at: string;
  updated_at?: string;
  date_depart?: string;
  date_retour?: string;
  notes_pelerin?: string;
  prix_total?: number;
  statut_paiement?: string;
  reference_paiement?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private apiUrl = 'http://localhost:8000/api/reservations';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  /**
   * Crée une nouvelle réservation
   */
  createReservation(data: ReservationData): Observable<any> {
    console.log('📡 Création de réservation:', data);
    return this.http.post(this.apiUrl, data, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
getAgentByReservation(reservationId: number): Observable<any> {
  return this.http.get(`${this.apiUrl}/reservations/${reservationId}/agent`, { headers: this.getHeaders() });
}
  /**
   * Récupère toutes les réservations d'un pèlerin
   */
  getMesReservations(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user/${userId}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
  getGroupesDisponibles(packId: number): Observable<any> {
    return this.http.get(`${environment.apiUrl}/packs/${packId}/groupes-disponibles`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
  /**
   * Récupère les réservations d'un utilisateur spécifique
   */
  getUserReservations(userId: number): Observable<any> {
    console.log(`📡 Récupération des réservations pour l'utilisateur ${userId}`);
    return this.http.get(`${this.apiUrl}/user/${userId}`, { headers: this.getHeaders() })
      .pipe(
        map((response: any) => {
          console.log('✅ Réponse getUserReservations:', response);
          return response;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Récupère une réservation par son code
   */
  getReservationByCode(code: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/code/${code}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère une réservation par son ID
   */
  getReservation(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère les réservations par pack
   */
  getReservationsByPack(packId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}?pack_id=${packId}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère toutes les réservations avec filtres optionnels
   */
  getAllReservations(params?: any): Observable<any> {
    let url = this.apiUrl;
    if (params) {
      const queryParams = new URLSearchParams();
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          queryParams.append(key, params[key]);
        }
      });
      url += `?${queryParams.toString()}`;
    }
    return this.http.get(url, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère uniquement les demandes en attente
   */
  getPendingReservations(): Observable<any> {
    const url = `${this.apiUrl}/pending`;
    console.log('📡 Appel API vers:', url);
    return this.http.get<any>(url, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
  requestPayment(reservationId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/${reservationId}/request-payment`, {}, { headers: this.getHeaders() });
}
  /**
   * Traite une demande de réservation (valider ou refuser)
   */
  processReservation(id: number, action: 'confirmee' | 'annulee', motif?: string): Observable<any> {
    const data: any = { statut: action };
    if (motif) {
      data.motif = motif;
    }
    return this.http.post(`${this.apiUrl}/${id}/process`, data, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
  // ========== NOUVELLE MÉTHODE ==========
  getAgentReservations(): Observable<any> {
    const url = `${this.apiUrl}/agent/reservations`;
    console.log('📡 Appel API agent/reservations:', url);
    return this.http.get<any>(url, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Met à jour une réservation
   */
  updateReservation(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }
getConfirmedReservations(): Observable<any> {
  const url = `${this.apiUrl}/confirmed`;
  console.log('📡 Appel API vers:', url);
  return this.http.get<any>(url, { headers: this.getHeaders() })
    .pipe(catchError(this.handleError));
}
  /**
   * Annule une réservation
   */
  annulerReservation(id: number, motif?: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}/annuler`, { motif }, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Supprime une réservation
   */
  deleteReservation(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère les documents d'une réservation
   */
  getReservationDocuments(reservationId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${reservationId}/documents`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Demande des documents manquants pour une réservation
   */
  requestMissingDocuments(reservationId: number, documents: string[]): Observable<any> {
    console.log(`📡 Demande de documents pour la réservation ${reservationId}:`, documents);
    return this.http.post(`${this.apiUrl}/${reservationId}/documents/request`, { documents }, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Relance pour un document spécifique
   */
  remindDocument(reservationId: number, documentType: string, message: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${reservationId}/documents/${documentType}/remind`, { message }, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Propose un pack alternatif
   */
  proposeAlternative(reservationId: number, packId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${reservationId}/propose-alternative`, { pack_id: packId }, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère les statistiques des pèlerins pour l'agent
   */
  getPilgrimsStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/agent/pilgrims-stats`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère les statistiques générales
   */
  getStatistiques(): Observable<any> {
    return this.http.get(`${this.apiUrl}/statistiques`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Vérifie la disponibilité
   */
  checkDisponibilite(packId: number, dateDepart: string, dateRetour: string, nombrePersonnes: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/check-disponibilite`, {
      pack_id: packId,
      date_depart: dateDepart,
      date_retour: dateRetour,
      nombre_personnes: nombrePersonnes
    }, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Crée une réservation personnalisée
   */
  createReservationPersonnalisee(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/personnalisee`, data, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère toutes les réservations unifiées (standard + personnalisées)
   */
  getUnifiedReservations(): Observable<any> {
    return this.http.get(`${this.apiUrl}/unified`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Gestionnaire d'erreurs
   */
  private handleError(error: any): Observable<never> {
    console.error('❌ Erreur API ReservationService:', error);

    let errorMessage = 'Une erreur est survenue';

    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.status === 401) {
      errorMessage = 'Session expirée. Veuillez vous reconnecter.';
    } else if (error.status === 403) {
      errorMessage = 'Accès non autorisé.';
    } else if (error.status === 404) {
      errorMessage = 'Ressource non trouvée.';
    } else if (error.status === 422 && error.error?.errors) {
      const errors = error.error.errors;
      errorMessage = 'Erreurs de validation:\n';
      Object.keys(errors).forEach(key => {
        errorMessage += `- ${errors[key].join(', ')}\n`;
      });
    }

    return throwError(() => ({ success: false, message: errorMessage, error: error.error }));
  }
}
