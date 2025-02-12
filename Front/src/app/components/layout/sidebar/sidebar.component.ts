import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})

export class SidebarComponent {

  isLoginPage = false;

  constructor(private router: Router) {

  this.router.events.subscribe(() => {
    this.isLoginPage = this.router.url === '/login';
    });
  }
  logOut() {
    this.router.navigate(['/login']);
  }
}
