import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { authState } from 'rxfire/auth';
import { firstValueFrom } from 'rxjs';

export const authGuard = async () => {
  const auth = inject(Auth);
  const router = inject(Router);

  const user = await firstValueFrom(authState(auth));
  if (user) {
    return true; // Permite el acceso
  } else {
    router.navigate(['/login']); // Redirige al login si no está autenticado
    return false;
  }
};

