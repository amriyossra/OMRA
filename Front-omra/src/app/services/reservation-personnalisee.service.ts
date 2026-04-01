import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface ReservationPersonnaliseeData {
  pack_id: number;
  nombre_personnes: number;
  date_depart: string;
  date_retour: string;
  ville_depart: string;
  type_chambre: string;
  visa: boolean;
  assurance: boolean;
  guide: boolean;
  repas: boolean;
  zamzam: boolean;
  demandes_speciales?: string;
  prix_total: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReservationPersonnaliseeService {
  private apiUrl = 'http://localhost:8000/api/reservations-personnalisees';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  createReservation(data: ReservationPersonnaliseeData): Observable<any> {
    return this.http.post(this.apiUrl, data, { headers: this.getHeaders() }).pipe(
      catchError(error => {
        console.error('Erreur API createReservation personnalisée:', error);
        return throwError(() => new Error(error.error?.message || 'Erreur lors de la réservation personnalisée'));
      })
    );
  }

  getReservation(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`, { headers: this.getHeaders() }).pipe(
      catchError(error => {
        console.error('Erreur API getReservation personnalisée:', error);
        return throwError(() => new Error(error.error?.message || 'Erreur lors de la récupération'));
      })
    );
  }

  getAllReservations(): Observable<any> {
    return this.http.get(this.apiUrl, { headers: this.getHeaders() }).pipe(
      catchError(error => {
        console.error('Erreur API getAllReservations personnalisées:', error);
        return throwError(() => error);
      })
    );
  }

  getPendingReservations(): Observable<any> {
    return this.http.get(`${this.apiUrl}?statut=en_attente`, { headers: this.getHeaders() }).pipe(
      catchError(error => {
        console.error('Erreur API getPendingReservations personnalisées:', error);
        return throwError(() => error);
      })
    );
  }

  updateStatut(id: number, statut: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, { statut }, { headers: this.getHeaders() }).pipe(
      catchError(error => {
        console.error('Erreur API updateStatut:', error);
        return throwError(() => error);
      })
    );
  }
}