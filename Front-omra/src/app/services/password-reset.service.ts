import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PasswordResetService {
  private apiUrl = environment.apiUrl || 'http://localhost:8000/api';

  constructor(private http: HttpClient) {}

  resetPasswordDirect(data: {
    email: string;
    password: string;
    password_confirmation: string;
    role: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password-direct`, data);
  }

  checkEmail(email: string, role: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/check-email`, { email, role });
  }
}