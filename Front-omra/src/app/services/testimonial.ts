// src/app/services/testimonial.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface Testimonial {
  id?: number;
  user_name?: string;
  rating: number;
  comment: string;
  status?: string;
  created_at?: string;
  can_modify?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TestimonialService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getPublicTestimonials(): Observable<{success: boolean, data: Testimonial[]}> {
    return this.http.get<{success: boolean, data: Testimonial[]}>(`${this.apiUrl}/testimonials`);
  }

  getMyTestimonials(): Observable<{success: boolean, data: Testimonial[]}> {
    return this.http.get<{success: boolean, data: Testimonial[]}>(`${this.apiUrl}/testimonials/my-testimonials`, {
      headers: this.getAuthHeaders()
    });
  }

  createTestimonial(data: {rating: number, comment: string, reservation_id?: number}): Observable<{success: boolean, data: Testimonial, message?: string}> {
    return this.http.post<{success: boolean, data: Testimonial, message?: string}>(`${this.apiUrl}/testimonials`, data, {
      headers: this.getAuthHeaders()
    });
  }

  updateTestimonial(id: number, data: {rating: number, comment: string}): Observable<{success: boolean, data: Testimonial, message?: string}> {
    return this.http.put<{success: boolean, data: Testimonial, message?: string}>(`${this.apiUrl}/testimonials/${id}`, data, {
      headers: this.getAuthHeaders()
    });
  }

  deleteTestimonial(id: number): Observable<{success: boolean, message?: string}> {
    return this.http.delete<{success: boolean, message?: string}>(`${this.apiUrl}/testimonials/${id}`, {
      headers: this.getAuthHeaders()
    });
  }
}