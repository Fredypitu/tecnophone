import { Component, OnInit } from '@angular/core';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { ThemeService } from './services/theme/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})

export class AppComponent implements OnInit {
  title = 'Front';
  constructor(
    private auth: Auth, 
    private router: Router,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    // El ThemeService se inicializa automáticamente
    // No necesitamos hacer nada más aquí
    
/*     onAuthStateChanged(this.auth, (user) => {
      if (user) {
        this.router.navigate(['/dashboard']);
      } else {
        this.router.navigate(['/login']);
      }
    }); */
  }
}
