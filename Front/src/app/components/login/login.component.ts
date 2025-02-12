// src/app/login/login.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { LoginForm } from '../../models/login.interface';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})

export class LoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private auth: Auth,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  // Función auxiliar para verificar errores
  hasError(controlName: string, errorName: string): boolean {
    const control = this.loginForm.get(controlName);
    return control?.touched && control?.errors?.[errorName];
  }

  async login() {
    if (this.loginForm.invalid) {
      return;
    }

    const formValue = this.loginForm.value as LoginForm;
    const { email, password } = formValue;

    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      console.log('Usuario autenticado:', userCredential.user);
      this.router.navigate(['/dashboard']);
    } catch (error) {
      console.error('Error al autenticar:', error);
      this.errorMessage = 'Credenciales incorrectas. Inténtalo de nuevo.';
    }
  }
}

