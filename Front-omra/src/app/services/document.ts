// services/document.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

export interface Document {
  id: number;
  type: string;
  original_name: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  status: string;
  version: number;
  created_at: string;
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private apiUrl = 'http://localhost:8000/api/documents';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({ 'Accept': 'application/json' });
    if (token) headers = headers.set('Authorization', `Bearer ${token}`);
    return headers;
  }

  // ============ RÉSERVATIONS STANDARD ============

  uploadDocument(reservationId: number, type: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('document_type', type);
    return this.http.post(`${this.apiUrl}/upload/reservation/${reservationId}`, formData, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log(`✅ Document ${type} uploadé pour réservation ${reservationId}`)),
        catchError(this.handleError)
      );
  }

  getReservationDocuments(reservationId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/reservation/${reservationId}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getReservationDocument(reservationId: number, documentType: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/reservation/${reservationId}/${documentType}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  downloadReservationDocument(documentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/reservation/${documentId}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    }).pipe(catchError(this.handleError));
  }

  openReservationDocument(documentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/open/reservation/${documentId}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    }).pipe(catchError(this.handleError));
  }

  // ============ DEMANDES PERSONNALISÉES ============

  uploadDemandeDocument(demandeId: number, type: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('document_type', type);
    console.log(`📡 Upload document ${type} pour demande ${demandeId}`);
    return this.http.post(`${this.apiUrl}/upload/demande/${demandeId}`, formData, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log(`✅ Document ${type} uploadé pour demande ${demandeId}`)),
        catchError(this.handleError)
      );
  }

  getDemandeDocuments(demandeId: number): Observable<any> {
    console.log(`📡 Récupération documents pour demande ${demandeId}`);
    return this.http.get(`${this.apiUrl}/demande/${demandeId}`, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log(`✅ Documents récupérés pour demande ${demandeId}`)),
        catchError(this.handleError)
      );
  }

  getDemandeDocument(demandeId: number, documentType: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/demande/${demandeId}/${documentType}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  downloadDemandeDocument(documentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/demande/${documentId}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    }).pipe(catchError(this.handleError));
  }

  openDemandeDocument(documentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/open/demande/${documentId}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    }).pipe(catchError(this.handleError));
  }

  // ============ MÉTHODES GÉNÉRIQUES ============

  openDocument(documentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/open/${documentId}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    }).pipe(catchError(this.handleError));
  }

  downloadDocument(documentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/download/${documentId}`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    }).pipe(catchError(this.handleError));
  }

  checkRequiredDocuments(reservationId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/check/${reservationId}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('❌ Erreur API DocumentService:', error);
    return throwError(() => error);
  }
}