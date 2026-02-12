import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ThemeService, Theme } from '../../../services/theme/theme.service';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button 
      class="theme-toggle-btn"
      (click)="toggleTheme()"
      [class.dark-mode]="isDark"
      [attr.aria-label]="isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'"
      type="button">
      <div class="icon-container">
        <i [class]="isDark ? 'fas fa-sun' : 'fas fa-moon'" 
           [class.rotate]="isAnimating"></i>
      </div>
      <span class="theme-text">{{ isDark ? 'Claro' : 'Oscuro' }}</span>
    </button>
  `,
  styles: [`
    .theme-toggle-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: #ffffff;
      border: 2px solid #dee2e6;
      border-radius: 25px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 0.875rem;
      font-weight: 500;
      color: #212529;
      min-height: 44px;
      min-width: 44px;
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }
    
    .theme-toggle-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      border-color: #0d6efd;
    }
    
    .theme-toggle-btn:active {
      transform: translateY(0);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    
    .theme-toggle-btn:focus {
      outline: none;
      box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.25);
    }
    
    .theme-toggle-btn.dark-mode {
      background: #212529;
      border-color: #6c757d;
      color: #f8f9fa;
    }
    
    .theme-toggle-btn.dark-mode .icon-container {
      background: linear-gradient(135deg, #ffd700 0%, #ff8c00 100%);
    }
    
    .theme-toggle-btn.dark-mode .icon-container i {
      color: #1a1d29;
    }
    
    .theme-toggle-btn.dark-mode:hover {
      border-color: #ffd700;
    }
    
    .theme-toggle-btn.dark-mode:focus {
      box-shadow: 0 0 0 3px rgba(255, 215, 0, 0.25);
    }
    
    .icon-container {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
      border-radius: 50%;
      transition: all 0.3s ease;
    }
    
    .icon-container i {
      font-size: 0.875rem;
      color: white;
      transition: all 0.3s ease;
    }
    
    .icon-container i.rotate {
      transform: rotate(360deg);
    }
    
    .theme-text {
      font-weight: 500;
      transition: all 0.3s ease;
    }
    
    @media (max-width: 480px) {
      .theme-text {
        display: none;
      }
    }
    
    @media (hover: none) and (pointer: coarse) {
      .theme-toggle-btn:hover {
        transform: none;
        box-shadow: none;
      }
      
      .theme-toggle-btn:active {
        transform: scale(0.95);
        transition: transform 0.1s ease;
      }
    }
  `]
})
export class ThemeToggleComponent implements OnInit, OnDestroy {
  isDark = false;
  isAnimating = false;
  private themeSubscription?: Subscription;

  constructor(private themeService: ThemeService) {}

  ngOnInit(): void {
    // Suscribirse a cambios de tema con debounce para evitar renders excesivos
    this.themeSubscription = this.themeService.theme$.subscribe(theme => {
      // Usar setTimeout para evitar problemas de renderizado
      setTimeout(() => {
        this.updateThemeState();
      }, 0);
    });
    
    // Estado inicial
    this.updateThemeState();
  }

  ngOnDestroy(): void {
    this.themeSubscription?.unsubscribe();
  }

  private updateThemeState(): void {
    this.isDark = this.themeService.isDarkMode();
  }

  toggleTheme(): void {
    // Prevenir múltiples clicks durante la animación
    if (this.isAnimating) return;
    
    // Activar animación
    this.isAnimating = true;
    
    // Cambiar tema con un pequeño delay para suavizar la transición
    requestAnimationFrame(() => {
      this.themeService.toggleTheme();
    });
    
    // Desactivar animación después de completarse
    setTimeout(() => {
      this.isAnimating = false;
    }, 300);
  }
}