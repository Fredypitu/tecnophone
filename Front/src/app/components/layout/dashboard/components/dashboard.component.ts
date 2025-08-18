import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';


@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})

export class DashboardComponent implements OnInit {
  userName: string = '';

  constructor(private authService: AuthService) {}
  
  ngOnInit(): void {
    this.userName = this.authService.displayName;

        this.authService.currentUser$.subscribe(() => {
          this.userName = this.authService.displayName;
        });
    }
}