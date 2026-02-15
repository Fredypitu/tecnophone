import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { LoadingService } from '../../services/loading/loading.service';
import { NotificationService } from '../../services/notification/notification.service';
import { FormHelper } from '../../helpers/form-helper';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';
  isPasswordVisible: boolean = false;

  constructor(
    private fb: FormBuilder,
    private auth: Auth,
    private router: Router,
    private loadingService: LoadingService,
    private notificationService: NotificationService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePasswordVisibility(): void {
  this.isPasswordVisible = !this.isPasswordVisible;
}

  // Usar FormHelper para verificar errores
  hasError(controlName: string, errorName: string): boolean {
    return FormHelper.hasError(this.loginForm, controlName, errorName);
  }

  // Obtener mensaje de error usando FormHelper
  getErrorMessage(controlName: string): string {
    return FormHelper.getErrorMessage(this.loginForm, controlName);
  }

  // Obtener clases CSS para el campo
  getFieldClasses(controlName: string): string {
    return FormHelper.getFieldClasses(this.loginForm, controlName);
  }

  async login(): Promise<void> {
    // Validar formulario usando FormHelper
    if (!FormHelper.validateForm(this.loginForm)) {
      this.notificationService.validationError('Por favor, complete todos los campos correctamente');
      return;
    }

    const { email, password } = FormHelper.trimFormValues(this.loginForm);

    try {
      // Usar el servicio de loading para manejar el estado de carga
      const userCredential = await this.loadingService.executeWithLoading(
        signInWithEmailAndPassword(this.auth, email, password)
      );

      console.log('Usuario autenticado:', userCredential.user);
      
      this.notificationService.showSuccess(
        `¡Bienvenido ${userCredential.user.email}!`,
        'Inicio de Sesión Exitoso'
      );

      // Redirige al dashboard después del login exitoso
      this.router.navigate(['/dashboard']);
      
    } catch (error: any) {
      console.error('Error al autenticar:', error);
      
      // Manejar diferentes tipos de errores de Firebase
      let errorMessage = 'Credenciales incorrectas. Inténtalo de nuevo.';
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = 'No existe una cuenta con este email';
          break;
        case 'auth/wrong-password':
          errorMessage = 'Contraseña incorrecta';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Email inválido';
          break;
        case 'auth/user-disabled':
          errorMessage = 'Esta cuenta ha sido deshabilitada';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Demasiados intentos fallidos. Intente más tarde';
          break;
        case 'auth/network-request-failed':
          errorMessage = 'Error de conexión. Verifique su internet';
          break;
      }

      this.errorMessage = errorMessage;
      this.notificationService.showError(errorMessage, 'Error de Autenticación');
    }
  }
}