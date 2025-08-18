import { Injectable } from '@angular/core';
import { Auth, User, onAuthStateChanged, signOut } from '@angular/fire/auth';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);

  constructor(private auth: Auth) {
    // Suscribirse a cambios de sesión
    onAuthStateChanged(this.auth, (user) => {
      this.currentUserSubject.next(user);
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
  logout(): Promise<void> {
    return signOut(this.auth);
  }
}
