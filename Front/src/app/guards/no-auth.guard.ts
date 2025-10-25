import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NoAuthGuard implements CanActivate {
  
  constructor(private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    
    // Verificar si hay un token en localStorage
    const token = localStorage.getItem('token');
    
    if (!token) {
      // Si no hay token, permitir acceso (para login)
      return true;
    }
    
    // Si ya está autenticado, redirigir al dashboard
    console.log('Usuario ya autenticado, redirigiendo al dashboard');
    return this.router.createUrlTree(['/dashboard']);
  }
}
