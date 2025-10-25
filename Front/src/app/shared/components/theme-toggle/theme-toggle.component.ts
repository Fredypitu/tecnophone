import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ThemeService, Theme } from '../../../services/theme/theme.service';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button 
      class="theme-toggle-btn"
      (click)="toggleTheme()"
      [class.dark]="isDark"
      [title]="isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'">
      <div class="toggle-track">
        <div class="toggle-thumb">
          <i [class]="isDark ? 'fas fa-moon' : 'fas fa-sun'"></i>
        </div>
      </div>
    </button>
  `,
  styles: [`
    .theme-toggle-btn {
      position: relative;
      width: 60px;
      height: 32px;
      background: linear-gradient(135deg, #e9ecef 0%, #dee2e6 100%);
      border: 2px solid #dee2e6;
      border-radius: 16px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      padding: 0;
      overflow: hidden;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
      
      &:active {
        transform: translateY(0);
      }
      
      &:focus {
        outline: none;
        box-shadow: 0 0 0 3px rgba(79, 172, 254, 0.3);
      }
      
      &.dark {
        background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%);
        border-color: #4a5568;
        
        &:focus {
          box-shadow: 0 0 0 3px rgba(100, 255, 218, 0.3);
        }
        
        .toggle-thumb {
          transform: translateX(28px);
          background: linear-gradient(135deg, #64ffda 0%, #a855f7 100%);
          box-shadow: 0 2px 8px rgba(100, 255, 218, 0.4);
          
          i {
            color: #1a1d29;
          }
        }
      }
    }
    
    .toggle-track {
      position: relative;
      width: 100%;
      height: 100%;
    }
    
    .toggle-thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 24px;
      height: 24px;
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 2px 8px rgba(79, 172, 254, 0.4);
      
      i {
        font-size: 0.75rem;
        color: white;
        transition: all 0.3s ease;
      }
    }
  `]
})
export class ThemeToggleComponent implements OnInit, OnDestroy {
  isDark = false;
  private themeSubscription?: Subscription;

  constructor(private themeService: ThemeService) {}

  ngOnInit(): void {
    // Suscribirse a cambios de tema
    this.themeSubscription = this.themeService.theme$.subscribe(theme => {
      this.updateThemeState();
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
    this.themeService.toggleTheme();
  }
}