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
        <i class="fas" 
           [class.fa-sun]="isDark" 
           [class.fa-moon]="!isDark"
           [class.rotate]="isAnimating"></i>
      </div>
      <span class="theme-text">{{ isDark ? 'Claro' : 'Oscuro' }}</span>
    </button>
  `,
  styleUrls: ['./theme-toggle.component.scss']
})
export class ThemeToggleComponent implements OnInit, OnDestroy {
  isDark = false;
  isAnimating = false;
  private themeSubscription?: Subscription;

  constructor(private themeService: ThemeService) {}

  ngOnInit(): void {
    this.themeSubscription = this.themeService.theme$.subscribe(theme => {
      this.calculateThemeState(theme);
    });
  }

  ngOnDestroy(): void {
    this.themeSubscription?.unsubscribe();
  }

  private calculateThemeState(theme: Theme): void {
    if (theme === 'auto') {
      this.isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    } else {
      this.isDark = theme === 'dark';
    }
  }

  toggleTheme(): void {
    if (this.isAnimating) return;
    
    this.isAnimating = true;
    
    this.themeService.toggleTheme();
    
    setTimeout(() => {
      this.isAnimating = false;
    }, 300);
  }
}