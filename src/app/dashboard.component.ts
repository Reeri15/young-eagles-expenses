import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { RequestService, User } from './request.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="dashboard-container">
      <!-- Sidebar Navigation -->
      <nav class="sidebar" [class.collapsed]="sidebarCollapsed">
        <div class="sidebar-header">
          <div class="logo">
            <h2>Young Eagles</h2>
            <span>Daycare</span>
          </div>
          <button class="collapse-btn" (click)="toggleSidebar()">
            <span class="material-icons">{{ sidebarCollapsed ? 'menu' : 'close' }}</span>
          </button>
        </div>

        <div class="nav-menu">
          <a routerLink="/dashboard/overview" 
             routerLinkActive="active" 
             class="nav-item">
            <span class="nav-icon">📊</span>
            <span class="nav-text" *ngIf="!sidebarCollapsed">Dashboard</span>
          </a>

          <a routerLink="/dashboard/requests" 
             routerLinkActive="active" 
             class="nav-item">
            <span class="nav-icon">📋</span>
            <span class="nav-text" *ngIf="!sidebarCollapsed">Submit Request</span>
          </a>

          <a routerLink="/dashboard/history" 
             routerLinkActive="active" 
             class="nav-item">
            <span class="nav-icon">📜</span>
            <span class="nav-text" *ngIf="!sidebarCollapsed">Request History</span>
          </a>

          <a routerLink="/dashboard/admin" 
             routerLinkActive="active" 
             class="nav-item"
             *ngIf="isAdmin">
            <span class="nav-icon">✅</span>
            <span class="nav-text" *ngIf="!sidebarCollapsed">Admin Approval</span>
          </a>
        </div>

        <div class="sidebar-footer">
          <div class="user-info" *ngIf="!sidebarCollapsed && currentUser">
            <div class="user-avatar">{{ currentUser.name.charAt(0) }}</div>
            <div class="user-details">
              <div class="user-name">{{ currentUser.name }}</div>
              <div class="user-role">{{ currentUser.role }}</div>
            </div>
          </div>
          <button class="logout-btn" (click)="logout()" [title]="'Logout'">
            <span class="nav-icon">🚪</span>
            <span class="nav-text" *ngIf="!sidebarCollapsed">Logout</span>
          </button>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="main-content" [class.expanded]="sidebarCollapsed">
        <header class="main-header">
          <button class="mobile-menu-btn" (click)="toggleSidebar()">☰</button>
          <div class="page-title">
            <h1>{{ pageTitle }}</h1>
          </div>
          <div class="header-actions">
            <div class="user-profile" *ngIf="currentUser">
              <span>{{ currentUser.name }}</span>
              <div class="user-avatar small">{{ currentUser.name.charAt(0) }}</div>
            </div>
          </div>
        </header>

        <div class="content-area">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>

    <!-- Mobile Overlay -->
    <div class="mobile-overlay" 
         *ngIf="!sidebarCollapsed" 
         (click)="toggleSidebar()"></div>
  `,
  styles: [`
    .dashboard-container {
      display: flex;
      height: 100vh;
      background-color: #f5f5f5;
    }

    /* Sidebar Styles */
    .sidebar {
      width: 280px;
      background: #ffffff;
      border-right: 1px solid #e8eaed;
      display: flex;
      flex-direction: column;
      transition: width 0.3s ease;
      position: fixed;
      height: 100vh;
      z-index: 1000;
      box-shadow: 2px 0 4px rgba(0, 0, 0, 0.1);
    }

    .sidebar.collapsed {
      width: 64px;
    }

    .sidebar-header {
      padding: 20px;
      border-bottom: 1px solid #e8eaed;
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 80px;
    }

    .logo h2 {
      font-size: 1.25rem;
      font-weight: 500;
      color: #1a73e8;
      margin: 0;
      white-space: nowrap;
    }

    .logo span {
      font-size: 0.875rem;
      color: #5f6368;
      display: block;
    }

    .collapse-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
      border-radius: 4px;
      color: #5f6368;
      transition: background-color 0.2s;
    }

    .collapse-btn:hover {
      background-color: #f1f3f4;
    }

    .nav-menu {
      flex: 1;
      padding: 16px 0;
      overflow-y: auto;
    }

    .nav-item {
      display: flex;
      align-items: center;
      padding: 12px 20px;
      color: #5f6368;
      text-decoration: none;
      transition: background-color 0.2s, color 0.2s;
      margin: 4px 12px;
      border-radius: 8px;
      cursor: pointer;
    }

    .nav-item:hover {
      background-color: #f1f3f4;
      color: #202124;
    }

    .nav-item.active {
      background-color: #e8f0fe;
      color: #1a73e8;
    }

    .nav-icon {
      font-size: 1.5rem;
      margin-right: 16px;
      min-width: 24px;
      text-align: center;
    }

    .nav-text {
      font-weight: 500;
      white-space: nowrap;
    }

    .sidebar-footer {
      border-top: 1px solid #e8eaed;
      padding: 16px;
    }

    .user-info {
      display: flex;
      align-items: center;
      margin-bottom: 16px;
      padding: 8px;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background-color: #1a73e8;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 500;
      margin-right: 12px;
    }

    .user-avatar.small {
      width: 32px;
      height: 32px;
      font-size: 0.875rem;
    }

    .user-details {
      flex: 1;
    }

    .user-name {
      font-weight: 500;
      color: #202124;
      font-size: 0.875rem;
    }

    .user-role {
      font-size: 0.75rem;
      color: #5f6368;
      text-transform: capitalize;
    }

    .logout-btn {
      display: flex;
      align-items: center;
      width: 100%;
      padding: 12px 8px;
      background: none;
      border: none;
      color: #5f6368;
      cursor: pointer;
      border-radius: 8px;
      transition: background-color 0.2s;
    }

    .logout-btn:hover {
      background-color: #f1f3f4;
    }

    /* Main Content */
    .main-content {
      flex: 1;
      margin-left: 280px;
      display: flex;
      flex-direction: column;
      transition: margin-left 0.3s ease;
    }

    .main-content.expanded {
      margin-left: 64px;
    }

    .main-header {
      background: #ffffff;
      border-bottom: 1px solid #e8eaed;
      padding: 0 24px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    .mobile-menu-btn {
      display: none;
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #5f6368;
      padding: 8px;
    }

    .page-title h1 {
      font-size: 1.5rem;
      font-weight: 400;
      color: #202124;
      margin: 0;
    }

    .header-actions {
      display: flex;
      align-items: center;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 0.875rem;
      color: #5f6368;
    }

    .content-area {
      flex: 1;
      padding: 24px;
      overflow-y: auto;
    }

    .mobile-overlay {
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 999;
    }

    /* Mobile Styles */
    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
        width: 280px;
      }

      .sidebar.collapsed {
        transform: translateX(0);
        width: 280px;
      }

      .main-content {
        margin-left: 0;
      }

      .main-content.expanded {
        margin-left: 0;
      }

      .mobile-menu-btn {
        display: block;
      }

      .mobile-overlay {
        display: block;
      }

      .collapse-btn {
        display: none;
      }

      .sidebar-header {
        justify-content: center;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  sidebarCollapsed = false;
  currentUser: User | null = null;
  pageTitle = 'Dashboard';

  constructor(
    private requestService: RequestService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.requestService.getCurrentUser();
    
    if (!this.currentUser) {
      this.router.navigate(['/login']);
    }

    // Set initial page title based on current route
    this.updatePageTitle();
  }

  get isAdmin(): boolean {
    return this.requestService.isAdmin();
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  logout(): void {
    this.requestService.logout();
    this.router.navigate(['/login']);
  }

  private updatePageTitle(): void {
    const currentRoute = this.router.url;
    
    if (currentRoute.includes('overview')) {
      this.pageTitle = 'Dashboard Overview';
    } else if (currentRoute.includes('requests')) {
      this.pageTitle = 'Submit Request';
    } else if (currentRoute.includes('history')) {
      this.pageTitle = 'Request History';
    } else if (currentRoute.includes('admin')) {
      this.pageTitle = 'Admin Approval';
    } else {
      this.pageTitle = 'Dashboard';
    }
  }
}
