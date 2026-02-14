import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresIn?: number; // milisegundos
}

@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache = new Map<string, BehaviorSubject<any>>();
  private readonly DEFAULT_EXPIRATION = 5 * 60 * 1000; // 5 minutos

  constructor() {}

  /**
   * Obtiene un observable del caché
   */
  get<T>(key: string): Observable<T | null> {
    if (!this.cache.has(key)) {
      this.cache.set(key, new BehaviorSubject<T | null>(null));
    }
    return this.cache.get(key)!.asObservable();
  }

  /**
   * Obtiene el valor actual del caché (síncrono)
   */
  getValue<T>(key: string): T | null {
    const subject = this.cache.get(key);
    return subject ? subject.value : null;
  }

  /**
   * Guarda datos en el caché
   */
  set<T>(key: string, data: T, expiresIn: number = this.DEFAULT_EXPIRATION): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiresIn
    };

    if (!this.cache.has(key)) {
      this.cache.set(key, new BehaviorSubject<CacheEntry<T>>(entry));
    } else {
      this.cache.get(key)!.next(entry);
    }

    // Auto-expiración
    if (expiresIn > 0) {
      setTimeout(() => {
        this.invalidate(key);
      }, expiresIn);
    }
  }

  /**
   * Verifica si un dato en caché es válido
   */
  isValid(key: string): boolean {
    const subject = this.cache.get(key);
    if (!subject || !subject.value) {
      return false;
    }

    const entry = subject.value as CacheEntry<any>;
    if (!entry.expiresIn) {
      return true;
    }

    const age = Date.now() - entry.timestamp;
    return age < entry.expiresIn;
  }

  /**
   * Invalida (elimina) una entrada del caché
   */
  invalidate(key: string): void {
    const subject = this.cache.get(key);
    if (subject) {
      subject.next(null);
    }
  }

  /**
   * Invalida múltiples entradas que coincidan con un patrón
   */
  invalidatePattern(pattern: string): void {
    const regex = new RegExp(pattern);
    Array.from(this.cache.keys())
      .filter(key => regex.test(key))
      .forEach(key => this.invalidate(key));
  }

  /**
   * Limpia todo el caché
   */
  clear(): void {
    this.cache.forEach(subject => subject.next(null));
    this.cache.clear();
  }

  /**
   * Actualiza parcialmente un dato en caché
   */
  update<T>(key: string, updateFn: (current: T) => T): void {
    const subject = this.cache.get(key);
    if (subject && subject.value) {
      const entry = subject.value as CacheEntry<T>;
      const updatedData = updateFn(entry.data);
      this.set(key, updatedData, entry.expiresIn);
    }
  }
}
