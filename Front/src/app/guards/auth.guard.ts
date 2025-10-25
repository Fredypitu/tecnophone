import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  constructor(private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    
    // Verificar si hay un token en localStorage
    const token = localStorage.getItem('token');
    
    if (token) {
      // TODO: Validar que el token no esté expirado
      // TODO: Validar el token con el backend
      return true;
    }
    
    // Si no hay token, redirigir al login
    console.warn('Acceso denegado - No hay token de autenticación');
    return this.router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url }
    });
  }
}
