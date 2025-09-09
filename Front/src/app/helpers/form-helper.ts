import { AbstractControl, FormGroup } from '@angular/forms';

export class FormHelper {
  
  /**
   * Verifica si un campo tiene un error específico
   */
  static hasError(form: FormGroup, controlName: string, errorName: string): boolean {
    const control = form.get(controlName);
    return !!(control?.touched && control?.errors?.[errorName]);
  }

  /**
   * Verifica si un campo es inválido y ha sido tocado
   */
  static isFieldInvalid(form: FormGroup, controlName: string): boolean {
    const control = form.get(controlName);
    return !!(control?.invalid && control?.touched);
  }

  /**
   * Obtiene el primer mensaje de error de un campo
   */
  static getErrorMessage(form: FormGroup, controlName: string): string {
    const control = form.get(controlName);
    if (!control?.errors || !control.touched) {
      return '';
    }

    const errors = control.errors;
    
    // Errores personalizados primero
    if (errors['invalidDni']) {
      return errors['invalidDni'].message;
    }
    if (errors['invalidPhone']) {
      return errors['invalidPhone'].message;
    }
    if (errors['invalidPrice']) {
      return errors['invalidPrice'].message;
    }
    if (errors['invalidDate']) {
      return errors['invalidDate'].message;
    }
    if (errors['strongPassword']) {
      const passwordErrors = errors['strongPassword'];
      return Object.values(passwordErrors).join(', ');
    }
    if (errors['passwordMismatch']) {
      return errors['passwordMismatch'].message;
    }

    // Errores estándar
    if (errors['required']) {
      return `Este campo es requerido`;
    }
    if (errors['email']) {
      return 'Ingrese un email válido';
    }
    if (errors['minlength']) {
      return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
    }
    if (errors['maxlength']) {
      return `Máximo ${errors['maxlength'].requiredLength} caracteres`;
    }
    if (errors['min']) {
      return `El valor mínimo es ${errors['min'].min}`;
    }
    if (errors['max']) {
      return `El valor máximo es ${errors['max'].max}`;
    }
    if (errors['pattern']) {
      return 'Formato inválido';
    }

    return 'Campo inválido';
  }

  /**
   * Marca todos los campos de un formulario como tocados
   */
  static markAllFieldsAsTouched(form: FormGroup): void {
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      if (control) {
        control.markAsTouched();
        
        // Si es un FormGroup anidado, aplicar recursivamente
        if (control instanceof FormGroup) {
          this.markAllFieldsAsTouched(control);
        }
      }
    });
  }

  /**
   * Resetea un formulario y limpia todos los errores
   */
  static resetForm(form: FormGroup): void {
    form.reset();
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });
  }

  /**
   * Obtiene todos los errores de un formulario
   */
  static getAllErrors(form: FormGroup): any {
    let formErrors: any = {};

    Object.keys(form.controls).forEach(key => {
      const controlErrors = form.get(key)?.errors;
      if (controlErrors) {
        formErrors[key] = controlErrors;
      }
    });

    return formErrors;
  }

  /**
   * Verifica si el formulario es válido y muestra errores si no lo es
   */
  static validateForm(form: FormGroup): boolean {
    if (form.valid) {
      return true;
    }

    this.markAllFieldsAsTouched(form);
    return false;
  }

  /**
   * Aplica clases CSS basadas en el estado del campo
   */
  static getFieldClasses(form: FormGroup, controlName: string): string {
    const control = form.get(controlName);
    if (!control) {
      return '';
    }

    let classes = 'form-control';
    
    if (control.touched) {
      if (control.valid) {
        classes += ' is-valid';
      } else {
        classes += ' is-invalid';
      }
    }

    return classes;
  }

  /**
   * Convierte los valores del formulario eliminando espacios en blanco
   */
  static trimFormValues(form: FormGroup): any {
    const values = form.value;
    const trimmedValues: any = {};

    Object.keys(values).forEach(key => {
      const value = values[key];
      if (typeof value === 'string') {
        trimmedValues[key] = value.trim();
      } else {
        trimmedValues[key] = value;
      }
    });

    return trimmedValues;
  }
}