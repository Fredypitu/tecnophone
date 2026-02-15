import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})

export class SidebarComponent implements OnInit {
  sidebarOpen = false;
  currentTime: string = '';

  constructor(private router: Router) {}
  ngOnInit(): void {
    this.startClock();
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar() {
    this.sidebarOpen = false;
  }

  logOut() {
    this.router.navigate(['/login']);
  }

  private startClock() {
    this.updateTime(); 
    setInterval(() => {
      this.updateTime();
    }, 1000);
  }

  private updateTime() {
    this.currentTime = new Date().toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
