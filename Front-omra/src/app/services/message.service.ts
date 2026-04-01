// src/app/services/message.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  reservation_id?: number;
  message: string;
  subject?: string;
  is_read: boolean;
  read_at?: string;
  created_at: string;
  sender?: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  receiver?: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
}

export interface Conversation {
  other_user_id: number;
  last_message_date: string;
  last_message_date_formatted: string;
  unread_count: number;
  last_message: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    avatar?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private apiUrl = `${environment.apiUrl}/messages`;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    let headers = new HttpHeaders({
      'Accept': 'application/json'
    });
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  /**
   * Envoyer un message
   */
  sendMessage(data: {
    receiver_id: number;
    message: string;
    subject?: string;
    reservation_id?: number;
  }): Observable<any> {
    console.log('📤 Envoi message:', { 
      receiver_id: data.receiver_id, 
      message: data.message.substring(0, 50) 
    });
    
    return this.http.post(`${this.apiUrl}/send`, data, { headers: this.getHeaders() }).pipe(
      tap((response: any) => {
        console.log('✅ Message envoyé avec succès:', response);
      }),
      catchError((error) => {
        console.error('❌ Erreur envoi message:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Récupérer les conversations
   */
  getConversations(): Observable<any> {
    console.log('📥 Récupération des conversations');
    
    return this.http.get(`${this.apiUrl}/conversations`, { headers: this.getHeaders() }).pipe(
      tap((response: any) => {
        console.log('✅ Conversations reçues:', response?.data?.length || 0);
      }),
      catchError((error) => {
        console.error('❌ Erreur récupération conversations:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Récupérer une conversation avec un utilisateur
   */
  getConversation(userId: number): Observable<any> {
    console.log('📥 Récupération conversation avec:', userId);
    
    return this.http.get(`${this.apiUrl}/conversation/${userId}`, { headers: this.getHeaders() }).pipe(
      tap((response: any) => {
        console.log('✅ Messages reçus:', response?.data?.length || 0);
        if (response?.data && response.data.length > 0) {
          response.data.forEach((msg: any, index: number) => {
            console.log(`Message ${index + 1}: sender=${msg.sender_id}, receiver=${msg.receiver_id}`);
          });
        }
      }),
      catchError((error) => {
        console.error('❌ Erreur récupération conversation:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Compter les messages non lus
   */
  getUnreadCount(): Observable<any> {
    console.log('📥 Récupération du nombre de messages non lus');
    
    return this.http.get(`${this.apiUrl}/unread-count`, { headers: this.getHeaders() }).pipe(
      tap((response: any) => {
        console.log('✅ Messages non lus:', response?.count || 0);
      }),
      catchError((error) => {
        console.error('❌ Erreur récupération unread count:', error);
        return throwError(() => error);
      })
    );
  }
  // Ajouter cette méthode

getMessages(): Observable<any> {
  console.log('📥 Récupération des messages');
  
  return this.http.get(`${this.apiUrl}`, { headers: this.getHeaders() }).pipe(
    tap((response: any) => {
      console.log('✅ Messages reçus:', response?.data?.length || 0);
    }),
    catchError((error) => {
      console.error('❌ Erreur récupération messages:', error);
      return throwError(() => error);
    })
  );
}
}