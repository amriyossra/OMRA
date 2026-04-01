// src/app/services/demande-personnalisee.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

export interface DemandePersonnaliseeData {
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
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
  nombre_chambres?: number;
  type_chambre?: string;
  date_depart?: string;
  date_retour?: string;
  ville_depart?: string;
  assurance?: boolean;
  visa?: boolean;
  transport_local?: boolean;
  guide_prive?: boolean;
  hotel_makkah?: string;
  hotel_medina?: string;
  repas_inclus?: boolean;
  zamzam?: boolean;
  regime_alimentaire?: string;
  regime_alimentaire_autre?: string;
  probleme_sante?: boolean;
  informations_medicales?: string;
  pack_titre?: string;
  pack_prix?: number;
  pack_duree?: number;
  pack_hotel?: string;
  pack_transport?: string;
  prix_total?: number;
  mode_paiement: 'stripe',
  statut_paiement?: string;
  notes_pelerin?: string;
  code_reservation?: string;
  demandes_speciales?: string;
  budget?: number;
  duree?: number;
  budget_min?: number;
  budget_max?: number;
}

export interface DemandePersonnaliseeResponse {
  success: boolean;
  message: string;
  data: any[];
  count?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DemandePersonnaliseeService {
  private apiUrl = 'http://localhost:8000/api/demandes-personnalisees';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    if (!token) {
      return new HttpHeaders({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      });
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  createDemande(data: DemandePersonnaliseeData): Observable<DemandePersonnaliseeResponse> {
    console.log('📤 Création demande personnalisée:', data);
    return this.http.post<DemandePersonnaliseeResponse>(this.apiUrl, data, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log('✅ Demande créée:', response)),
        catchError(this.handleError)
      );
  }

  getAllDemandes(): Observable<DemandePersonnaliseeResponse> {
    console.log('📡 Récupération de toutes les demandes');
    return this.http.get<DemandePersonnaliseeResponse>(this.apiUrl, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log('✅ Toutes les demandes:', response)),
        catchError(this.handleError)
      );
  }

  getAgentDemandes(): Observable<DemandePersonnaliseeResponse> {
    console.log('📡 Récupération des demandes pour agent');
    return this.http.get<DemandePersonnaliseeResponse>(`${this.apiUrl}/agent`, { headers: this.getHeaders() })
      .pipe(
        tap((response: DemandePersonnaliseeResponse) => {
          console.log('✅ Demandes agent reçues:', response);
          console.log('📊 Nombre de demandes:', response?.data?.length || 0);
          if (response?.data && response.data.length > 0) {
            response.data.forEach((demande: any, index: number) => {
              console.log(`Demande ${index + 1}:`, {
                id: demande.id,
                prenom: demande.prenom,
                nom: demande.nom,
                email: demande.email,
                statut: demande.statut
              });
            });
          }
        }),
        catchError(this.handleError)
      );
  }

  getMesDemandes(): Observable<DemandePersonnaliseeResponse> {
    console.log('📡 Récupération de mes demandes');
    return this.http.get<DemandePersonnaliseeResponse>(`${this.apiUrl}/mes-demandes`, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log('✅ Mes demandes:', response)),
        catchError(this.handleError)
      );
  }

  getDemande(id: number): Observable<DemandePersonnaliseeResponse> {
    return this.http.get<DemandePersonnaliseeResponse>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  updateStatut(id: number, statut: string): Observable<DemandePersonnaliseeResponse> {
    return this.http.put<DemandePersonnaliseeResponse>(
      `${this.apiUrl}/${id}`,
      { statut },
      { headers: this.getHeaders() }
    ).pipe(catchError(this.handleError));
  }

  processDemande(demandeId: number, statut: string, motif?: string): Observable<DemandePersonnaliseeResponse> {
    console.log(`📡 Traitement demande ${demandeId} -> ${statut}`);
    const data: any = { statut };
    if (motif) data.motif = motif;
    return this.http.post<DemandePersonnaliseeResponse>(
      `${this.apiUrl}/${demandeId}/process`,
      data,
      { headers: this.getHeaders() }
    ).pipe(
      tap(response => console.log(`✅ Demande ${demandeId} traitée:`, response)),
      catchError(this.handleError)
    );
  }

  requestMissingDocuments(demandeId: number, documents: string[]): Observable<DemandePersonnaliseeResponse> {
    console.log(`📡 Demande documents pour demande ${demandeId}:`, documents);
    return this.http.post<DemandePersonnaliseeResponse>(
      `${this.apiUrl}/${demandeId}/documents/request`,
      { documents },
      { headers: this.getHeaders() }
    ).pipe(
      tap(response => console.log(`✅ Demande documents envoyée:`, response)),
      catchError(this.handleError)
    );
  }

  addNote(id: number, note: string): Observable<DemandePersonnaliseeResponse> {
    return this.http.post<DemandePersonnaliseeResponse>(
      `${this.apiUrl}/${id}/notes`,
      { note },
      { headers: this.getHeaders() }
    ).pipe(catchError(this.handleError));
  }

  getDemandesByStatut(statut: string): Observable<DemandePersonnaliseeResponse> {
    return this.http.get<DemandePersonnaliseeResponse>(
      `${this.apiUrl}/statut/${statut}`,
      { headers: this.getHeaders() }
    ).pipe(catchError(this.handleError));
  }

  getRecentDemandes(limit: number = 10): Observable<DemandePersonnaliseeResponse> {
    return this.http.get<DemandePersonnaliseeResponse>(
      `${this.apiUrl}/recent?limit=${limit}`,
      { headers: this.getHeaders() }
    ).pipe(catchError(this.handleError));
  }

  getDemandesStats(): Observable<DemandePersonnaliseeResponse> {
    return this.http.get<DemandePersonnaliseeResponse>(
      `${this.apiUrl}/stats`,
      { headers: this.getHeaders() }
    ).pipe(catchError(this.handleError));
  }

  deleteDemande(id: number): Observable<DemandePersonnaliseeResponse> {
    return this.http.delete<DemandePersonnaliseeResponse>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    ).pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('❌ Erreur API DemandePersonnaliseeService:', error);
    let errorMessage = 'Une erreur est survenue';
    if (error.error?.message) errorMessage = error.error.message;
    else if (error.status === 401) errorMessage = 'Session expirée. Veuillez vous reconnecter.';
    else if (error.status === 403) errorMessage = 'Accès non autorisé.';
    else if (error.status === 404) errorMessage = 'Ressource non trouvée.';
    else if (error.status === 0) errorMessage = 'Impossible de se connecter au serveur.';
    return throwError(() => ({ success: false, message: errorMessage, status: error.status }));
  }
}
