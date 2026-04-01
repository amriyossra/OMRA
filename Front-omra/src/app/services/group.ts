import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Groupe {
  id: number;
  agent_id: number;
  pack_id: number;
  nom_groupe: string;
  date_depart?: string;
  nb_max_pelerins: number;
  statut: 'actif' | 'complet' | 'ferme';
  pack?: any;
  reservations?: any[];
  nb_pelerins_actuels?: number;
  created_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class GroupService {
  private apiUrl = `${environment.apiUrl}/groupes`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getGroupes(): Observable<any> {
    return this.http.get(this.apiUrl, { headers: this.getHeaders() });
  }

  getGroupe(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  createGroupe(data: { pack_id: number; nom_groupe: string; date_depart?: string; nb_max_pelerins?: number }): Observable<any> {
    return this.http.post(this.apiUrl, data, { headers: this.getHeaders() });
  }

  updateGroupe(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data, { headers: this.getHeaders() });
  }

  deleteGroupe(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }

  addReservationToGroupe(groupeId: number, reservationId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${groupeId}/add-reservation`, { reservation_id: reservationId }, { headers: this.getHeaders() });
  }

  removeReservationFromGroupe(groupeId: number, reservationId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${groupeId}/remove-reservation/${reservationId}`, { headers: this.getHeaders() });
  }
}
