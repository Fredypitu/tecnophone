import { Injectable } from '@angular/core';
import { Auth, User, onAuthStateChanged, signOut } from '@angular/fire/auth';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private readonly API_URL = environment.endpoint;

  constructor(
    private auth: Auth, 
    private http: HttpClient,
    private router: Router
  ) {
    // Suscribirse a cambios de sesión de Firebase
    onAuthStateChanged(this.auth, (user) => {
      console.log('Auth state changed:', user ? 'User logged in' : 'User logged out');
      this.currentUserSubject.next(user);
      
      if (!user) {
        // Si no hay usuario, redirigir al login
        this.router.navigate(['/login']);
      }
    });
  }

  get currentUser$(): Observable<User | null> {
    return this.currentUserSubject.asObservable();
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get displayName(): string {
    if (this.currentUser?.displayName) {
      return this.currentUser.displayName;
    }

    if (this.currentUser?.email) {
      return this.currentUser.email.split('@')[0];
    }

    return 'Usuario';
  }

  // Método para obtener token de Firebase válido
  async getFirebaseToken(): Promise<string | null> {
    try {
      if (this.currentUser) {
        return await this.currentUser.getIdToken(true); // Force refresh
      }
      return null;
    } catch (error) {
      console.error('Error getting Firebase token:', error);
      return null;
    }
  }

  // Validar token con el backend
  async validateToken(): Promise<boolean> {
    try {
      const token = await this.getFirebaseToken();
      if (!token) {
        return false;
      }

      const response = await this.http.post(`${this.API_URL}/api/Auth/validate`, {
        token: token
      }).toPromise();

      return !!response;
    } catch (error) {
      console.error('Error validating token:', error);
      return false;
    }
  }

  async logout(): Promise<void> {
    try {
      console.log('Logging out...');
      await signOut(this.auth);
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Error during logout:', error);
      // Forzar navegación al login incluso si hay error
      this.router.navigate(['/login']);
    }
  }

  // Método para verificar si el usuario está autenticado
  isAuthenticated(): boolean {
    return !!this.currentUser;
  }
}
