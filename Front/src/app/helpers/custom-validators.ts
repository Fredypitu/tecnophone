import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class CustomValidators {

  // Validador para DNI argentino
  static dniValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null; // Si está vacío, que lo maneje required
      }

      const dni = control.value.toString().replace(/\D/g, ''); // Solo números
      
      if (dni.length < 7 || dni.length > 8) {
        return { invalidDni: { message: 'El DNI debe tener entre 7 y 8 dígitos' } };
      }

      // Validar que no sean todos números iguales
      if (/^(\d)\1+$/.test(dni)) {
        return { invalidDni: { message: 'El DNI no puede tener todos los dígitos iguales' } };
      }

      return null;
    };
  }

  // Validador para teléfono argentino
  static phoneValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const phone = control.value.toString().replace(/\D/g, '');
      
      // Formato argentino: código de área + número (mínimo 10 dígitos)
      if (phone.length < 10 || phone.length > 15) {
        return { invalidPhone: { message: 'El teléfono debe tener entre 10 y 15 dígitos' } };
      }

      return null;
    };
  }

  // Validador para contraseña segura
  static strongPasswordValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const password = control.value;
      const errors: any = {};

      if (password.length < 8) {
        errors.minLength = 'Mínimo 8 caracteres';
      }

      if (!/[A-Z]/.test(password)) {
        errors.uppercase = 'Al menos una mayúscula';
      }

      if (!/[a-z]/.test(password)) {
        errors.lowercase = 'Al menos una minúscula';
      }

      if (!/\d/.test(password)) {
        errors.number = 'Al menos un número';
      }

      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.specialChar = 'Al menos un carácter especial';
      }

      return Object.keys(errors).length > 0 ? { strongPassword: errors } : null;
    };
  }

  // Validador para confirmar contraseña
  static matchPasswordValidator(passwordField: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.parent) {
        return null;
      }

      const password = control.parent.get(passwordField);
      const confirmPassword = control;

      if (!password || !confirmPassword) {
        return null;
      }

      if (password.value !== confirmPassword.value) {
        return { passwordMismatch: { message: 'Las contraseñas no coinciden' } };
      }

      return null;
    };
  }

  // Validador para precio/monto
  static priceValidator(min: number = 0, max: number = 999999): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const value = parseFloat(control.value);

      if (isNaN(value)) {
        return { invalidPrice: { message: 'Debe ser un número válido' } };
      }

      if (value < min) {
        return { invalidPrice: { message: `El valor mínimo es ${min}` } };
      }

      if (value > max) {
        return { invalidPrice: { message: `El valor máximo es ${max}` } };
      }

      return null;
    };
  }

  // Validador para fechas
  static dateRangeValidator(minDate?: Date, maxDate?: Date): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const inputDate = new Date(control.value);

      if (isNaN(inputDate.getTime())) {
        return { invalidDate: { message: 'Fecha inválida' } };
      }

      if (minDate && inputDate < minDate) {
        return { invalidDate: { message: `La fecha debe ser posterior a ${minDate.toLocaleDateString()}` } };
      }

      if (maxDate && inputDate > maxDate) {
        return { invalidDate: { message: `La fecha debe ser anterior a ${maxDate.toLocaleDateString()}` } };
      }

      return null;
    };
  }
}