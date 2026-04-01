import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface PackData {
  titre: string;
  description: string;
  prix: number;
  duree: number;
  hotel: string;
  transport: string;
  services: string;
  category: string;
  disponible: boolean;
  hotel_makkah?: string;
  hotel_medina?: string;
  type_chambre?: string;
  vue?: string;
  chambres_communicantes?: boolean;
  assurance?: boolean;
  visa?: boolean;
  transport_local?: boolean;
  guide_prive?: boolean;
  repas_inclus?: boolean;
  zamzam?: boolean;
  sim_card?: boolean;
  accompagnateur?: boolean;
  visites?: boolean;
}

export interface PackResponse {
  success: boolean;
  message: string;
  data: any;
}

@Injectable({
  providedIn: 'root'
})
export class PackService {
  private apiUrl = `${environment.apiUrl}/packs`;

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
   * Récupère tous les packs de l'agent connecté
   */
  getPacks(): Observable<PackResponse> {
    console.log('📡 Récupération des packs...');
    return this.http.get<PackResponse>(this.apiUrl, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Récupère les packs publics (disponibles pour les pèlerins)
   */
  getPublicPacks(): Observable<PackResponse> {
    console.log('📡 Appel API: GET /packs/public');
    return this.http.get<PackResponse>(`${this.apiUrl}/public`, { headers: this.getHeaders() })
      .pipe(
        map((response: any) => {
          console.log('✅ Réponse packs publics:', response);
          return response;
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Récupère un pack par son ID
   */
  getPackById(id: number): Observable<PackResponse> {
    return this.http.get<PackResponse>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Crée un nouveau pack
   */
  addPack(packData: PackData): Observable<PackResponse> {
    console.log('📡 Envoi au backend:', packData);
    return this.http.post<PackResponse>(this.apiUrl, packData, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Met à jour un pack existant
   */
  updatePack(id: number, packData: Partial<PackData>): Observable<PackResponse> {
    console.log(`📡 Mise à jour du pack ${id}:`, packData);
    return this.http.put<PackResponse>(`${this.apiUrl}/${id}`, packData, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Supprime un pack
   */
  deletePack(id: number): Observable<PackResponse> {
    return this.http.delete<PackResponse>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Filtre les packs selon les critères
   */
  filterPacks(criteres: any): Observable<PackResponse> {
    console.log('📤 Filtrage des packs avec critères:', criteres);
    
    const params = new URLSearchParams();
    
    if (criteres.duree) params.append('duree', criteres.duree);
    if (criteres.nombrePersonnes) params.append('nombre_personnes', criteres.nombrePersonnes);
    if (criteres.budgetMin) params.append('budget_min', criteres.budgetMin);
    if (criteres.budgetMax) params.append('budget_max', criteres.budgetMax);
    if (criteres.typeChambre) params.append('type_chambre', criteres.typeChambre);
    if (criteres.hotelMakkah) params.append('hotel_makkah', criteres.hotelMakkah);
    if (criteres.hotelMedina) params.append('hotel_medina', criteres.hotelMedina);
    if (criteres.assurance) params.append('assurance', '1');
    if (criteres.guide) params.append('guide_prive', '1');
    if (criteres.transport) params.append('transport_local', '1');
    if (criteres.repas) params.append('repas_inclus', '1');
    if (criteres.zamzam) params.append('zamzam', '1');
    
    const queryString = params.toString();
    const url = queryString ? `${this.apiUrl}/filter?${queryString}` : `${this.apiUrl}/filter`;
    
    console.log('🌐 URL de filtrage:', url);
    
    return this.http.get<PackResponse>(url, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Filtre les packs par budget
   */
  filterByBudget(min: number, max: number): Observable<PackResponse> {
    return this.http.get<PackResponse>(`${this.apiUrl}/filter/budget?min=${min}&max=${max}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  /**
   * Gestionnaire d'erreurs
   */
  private handleError(error: any): Observable<never> {
    console.error('❌ Erreur API PackService:', error);
    
    let errorMessage = 'Une erreur est survenue';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.status === 401) {
      errorMessage = 'Session expirée. Veuillez vous reconnecter.';
    } else if (error.status === 403) {
      errorMessage = 'Accès non autorisé.';
    } else if (error.status === 404) {
      errorMessage = 'Pack non trouvé.';
    } else if (error.status === 422 && error.error?.errors) {
      const errors = error.error.errors;
      errorMessage = 'Erreurs de validation:\n';
      Object.keys(errors).forEach(key => {
        errorMessage += `- ${errors[key].join(', ')}\n`;
      });
    }
    
    return throwError(() => ({ success: false, message: errorMessage, error: error.error, data: [] }));
  }
}