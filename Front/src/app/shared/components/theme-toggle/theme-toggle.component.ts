import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ThemeService, Theme } from '../../../services/theme/theme.service';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button 
      class="btn btn-outline-secondary btn-sm"
      (click)="toggleTheme()"
      [title]="isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'">
      <i [class]="isDark ? 'fas fa-sun' : 'fas fa-moon'"></i>
    </button>
  `,
  styles: [`
    .btn {
      width: 40px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease-in-out;
    }
    
    .btn:hover {
      transform: translateY(-1px);
    }
    
    .btn:active {
      transform: translateY(0);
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