import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'light' | 'dark' | 'auto';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly THEME_KEY = 'tecnophone-theme';
  private currentTheme = new BehaviorSubject<Theme>('light');

  public theme$ = this.currentTheme.asObservable();

  constructor() {
    this.initializeTheme();
    this.watchSystemTheme();
  }

  private initializeTheme(): void {
    const savedTheme = localStorage.getItem(this.THEME_KEY) as Theme;
    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches;

    if (savedTheme) {
      this.setTheme(savedTheme);
    } else if (prefersDark) {
      this.setTheme('dark');
    } else {
      this.setTheme('light');
    }
  }

  private watchSystemTheme(): void {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    mediaQuery.addEventListener('change', (e) => {
      if (this.currentTheme.value === 'auto') {
        this.applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  setTheme(theme: Theme): void {
    this.currentTheme.next(theme);
    localStorage.setItem(this.THEME_KEY, theme);

    if (theme === 'auto') {
      const prefersDark = window.matchMedia(
        '(prefers-color-scheme: dark)'
      ).matches;
      this.applyTheme(prefersDark ? 'dark' : 'light');
    } else {
      this.applyTheme(theme);
    }
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    const root = document.documentElement;
    
    // Usar requestAnimationFrame para evitar problemas de renderizado
    requestAnimationFrame(() => {
      if (theme === 'dark') {
        root.setAttribute('data-bs-theme', 'dark');
        root.setAttribute('data-theme', 'dark');
        root.classList.add('dark');
        document.body.classList.add('dark-mode');
      } else {
        root.setAttribute('data-bs-theme', 'light');
        root.setAttribute('data-theme', 'light');
        root.classList.remove('dark');
        document.body.classList.remove('dark-mode');
      }
      
      // Forzar repaint para evitar problemas de renderizado
      root.style.display = 'none';
      root.offsetHeight; // trigger reflow
      root.style.display = '';
    });
  }

  getCurrentTheme(): Theme {
    return this.currentTheme.value;
  }

  toggleTheme(): void {
    const current = this.getCurrentTheme();
    const next = current === 'light' ? 'dark' : 'light';
    this.setTheme(next);
  }

  isDarkMode(): boolean {
    return document.documentElement.getAttribute('data-bs-theme') === 'dark';
  }

  // Método para obtener colores CSS personalizados
  getCSSVariable(variable: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(variable)
      .trim();
  }

  // Método para establecer colores CSS personalizados
  setCSSVariable(variable: string, value: string): void {
    document.documentElement.style.setProperty(variable, value);
  }
}
