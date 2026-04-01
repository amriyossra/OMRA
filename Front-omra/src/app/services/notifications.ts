// services/notifications.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  private apiUrl = 'http://localhost:8000/api/notifications';

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({ 'Accept': 'application/json' });
    if (token) headers = headers.set('Authorization', `Bearer ${token}`);
    return headers;
  }

  getNotifications(): Observable<any> {
    return this.http.get(this.apiUrl, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getUnreadCount(): Observable<any> {
    return this.http.get(`${this.apiUrl}/unread-count`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  sendNotification(userId: number, userType: string, message: string): Observable<any> {
    const data = {
      receiver_id: userId,
      receiver_type: userType,
      type: 'message',
      message: message
    };
    console.log(`📡 Envoi notification à ${userType} ${userId}:`, message);
    return this.http.post(this.apiUrl, data, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log('✅ Notification envoyée:', response)),
        catchError(this.handleError)
      );
  }

  sendDocumentRequest(demandeId: number, documents: string[]): Observable<any> {
    const data = { documents };
    console.log(`📡 Demande documents pour demande ${demandeId}:`, documents);
    return this.http.post(`${this.apiUrl}/request-documents/${demandeId}`, data, { headers: this.getHeaders() })
      .pipe(
        tap(response => console.log('✅ Demande documents envoyée:', response)),
        catchError(this.handleError)
      );
  }

  markAsRead(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/read`, {}, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  markAllAsRead(): Observable<any> {
    return this.http.put(`${this.apiUrl}/read-all`, {}, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  requestMissingDocuments(reservationId: number, documents: string[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/request-documents/${reservationId}`, { documents }, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getPilgrimsWithNotifications(): Observable<any> {
    return this.http.get(`${this.apiUrl}/pilgrims-with-notifications`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getMyAgent(): Observable<any> {
    return this.http.get(`${this.apiUrl}/my-agent`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('❌ Erreur API NotificationsService:', error);
    return throwError(() => error);
  }
}