import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser = this.currentUserSubject.asObservable();
  private apiUrl = environment.apiUrl || 'http://localhost:8000/api';

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        this.currentUserSubject.next(JSON.parse(user));
      } catch (e) {
        console.error('Error parsing user data:', e);
        this.clearStorage();
      }
    }
  }

login(email: string, password: string, role: string): Observable<any> {
  return this.http.post(`${this.apiUrl}/login`, { email, password, role }).pipe(
    tap((response: any) => {
      console.log('🔐 Login response:', response);
      
      if (response.success && response.token) {
        // IMPORTANT: Prendre le rôle de response.role ou response.user.role
        const userRole = response.role || response.user?.role;
        
        console.log('💾 Sauvegarde - Token:', response.token.substring(0, 20) + '...');
        console.log('💾 Sauvegarde - Rôle:', userRole);
        console.log('💾 Sauvegarde - User:', response.user);
        
        this.saveUserData(response.token, response.user, userRole);
      }
    })
  );
}

register(userData: any): Observable<any> {
  console.log('📤 AuthService.register - Original:', userData);
  
  // Cloner les données
  const dataToSend: any = { ...userData };
  
  // Supprimer email_confirmation car Laravel utilise 'confirmed' rule
  delete dataToSend.email_confirmation;
  
  // Nettoyer les champs vides
  Object.keys(dataToSend).forEach(key => {
    if (dataToSend[key] === undefined || dataToSend[key] === null || dataToSend[key] === '') {
      delete dataToSend[key];
    }
  });
  
  // Pour agent: renommer agence en nom_agence
  if (dataToSend.role === 'agent') {
    if (dataToSend.agence) {
      dataToSend.nom_agence = dataToSend.agence;
      delete dataToSend.agence;
    }
  }
  
  // Pour admin: pas besoin d'agence
  if (dataToSend.role === 'admin') {
    delete dataToSend.agence;
  }
  
  // Pour pelerin: supprimer agence si existe
  if (dataToSend.role === 'pelerin') {
    delete dataToSend.agence;
    delete dataToSend.access_code;
    delete dataToSend.nom_agence;
  }
  
  console.log('📤 AuthService.register - Cleaned:', dataToSend);
  
  return this.http.post(`${this.apiUrl}/register`, dataToSend);
}
private notifyRoleChange() {
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'role',
    newValue: localStorage.getItem('role'),
    oldValue: null
  }));
}
 logout(): void {
  const token = this.getToken();
  if (token) {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    });

    this.http.post(`${this.apiUrl}/logout`, {}, { headers }).subscribe({
      next: () => {
        this.clearStorage();
        this.currentUserSubject.next(null);
        this.notifyRoleChange(); // Notifier les autres onglets
      },
      error: () => {
        this.clearStorage();
        this.currentUserSubject.next(null);
        this.notifyRoleChange();
      }
    });
  } else {
    this.clearStorage();
    this.currentUserSubject.next(null);
    this.notifyRoleChange();
  }
}

  private clearStorage(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    sessionStorage.clear();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getAuthHeaders() {
    const token = this.getToken();
    return token ? new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }) : new HttpHeaders();
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    return !!token;
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }
  
  updateAgent(data: any): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put(`${this.apiUrl}/agent/update`, data, { headers });
  }
  
  updateUser(data: any): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.put(`${this.apiUrl}/user/update`, data, { headers });
  }
  
saveUserData(token: string, user: any, role: string): void {
  console.log('💾 saveUserData - Token:', token.substring(0, 20) + '...');
  console.log('💾 saveUserData - Role reçu:', role);
  console.log('💾 saveUserData - User:', user);
  
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('role', role);  // ← S'assurer que role est bien sauvegardé
  localStorage.setItem('userId', user.id?.toString() || '');
  
  this.currentUserSubject.next(user);
  
  // Vérifier que tout est bien sauvegardé
  console.log('✅ Vérification localStorage après sauvegarde:');
  console.log('   - token:', !!localStorage.getItem('token'));
  console.log('   - role:', localStorage.getItem('role'));
  console.log('   - user:', localStorage.getItem('user'));
}
  deleteAccount(): Observable<any> {
    const headers = this.getAuthHeaders();
    return this.http.delete(`${this.apiUrl}/user/delete`, { headers });
  }

  hasRole(role: string): boolean {
    const storedRole = localStorage.getItem('role');
    return storedRole === role;
  }
}