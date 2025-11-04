import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RequestService, DashboardStats } from './request.service';

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="overview-container">
      <div class="page-header">
        <h2>Dashboard Overview</h2>
        <p>Quick overview of expense requests and approvals</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card total">
          <div class="stat-icon">📊</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.totalRequests || 0 }}</div>
            <div class="stat-label">Total Requests</div>
          </div>
        </div>

        <div class="stat-card pending">
          <div class="stat-icon">⏱️</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.pendingRequests || 0 }}</div>
            <div class="stat-label">Pending Approval</div>
          </div>
          <div class="stat-amount">{{ stats?.totalPendingAmount | currency:'ZAR':'symbol':'1.2-2' }}</div>
        </div>

        <div class="stat-card approved">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.approvedRequests || 0 }}</div>
            <div class="stat-label">Approved</div>
          </div>
          <div class="stat-amount">{{ stats?.totalApprovedAmount | currency:'ZAR':'symbol':'1.2-2' }}</div>
        </div>

        <div class="stat-card rejected">
          <div class="stat-icon">❌</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.rejectedRequests || 0 }}</div>
            <div class="stat-label">Rejected</div>
          </div>
        </div>
      </div>

      <div class="overview-section">
        <div class="section-header">
          <h3>Quick Actions</h3>
        </div>
        <div class="actions-grid">
          <a routerLink="/dashboard/requests" class="action-card">
            <div class="action-icon">📋</div>
            <div class="action-info">
              <h4>Submit New Request</h4>
              <p>Create a new expense request</p>
            </div>
          </a>

          <a routerLink="/dashboard/history" class="action-card">
            <div class="action-icon">📜</div>
            <div class="action-info">
              <h4>View Request History</h4>
              <p>See all your submitted requests</p>
            </div>
          </a>

          <a routerLink="/dashboard/admin" class="action-card" *ngIf="isAdmin">
            <div class="action-icon">✅</div>
            <div class="action-info">
              <h4>Review Requests</h4>
              <p>Approve or reject pending requests</p>
            </div>
          </a>
        </div>
      </div>

      <div class="overview-section" *ngIf="isAdmin && stats && stats.pendingRequests > 0">
        <div class="section-header">
          <h3>Attention Required</h3>
          <span class="badge">{{ stats?.pendingRequests }}</span>
        </div>
        <div class="alert-card">
          <div class="alert-icon">⚠️</div>
          <div class="alert-content">
            <h4>Pending Requests</h4>
            <p>There {{ stats?.pendingRequests === 1 ? 'is' : 'are' }} 
               {{ stats?.pendingRequests }} request{{ stats?.pendingRequests === 1 ? '' : 's' }} 
               waiting for approval.</p>
            <a routerLink="/dashboard/admin" class="alert-action">Review Now</a>
          </div>
        </div>
      </div>

      <div class="overview-section">
        <div class="section-header">
          <h3>Recent Activity</h3>
        </div>
        <div class="activity-list">
          <div class="activity-item" *ngIf="!recentActivity.length">
            <div class="activity-icon">📝</div>
            <div class="activity-content">
              <p>No recent activity</p>
              <span class="activity-time">Start by submitting your first request</span>
            </div>
          </div>
          
          <div class="activity-item" *ngFor="let activity of recentActivity">
            <div class="activity-icon">{{ getActivityIcon(activity.type) }}</div>
            <div class="activity-content">
              <p>{{ activity.message }}</p>
              <span class="activity-time">{{ activity.timestamp | date:'short' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overview-container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      margin-bottom: 32px;
    }

    .page-header h2 {
      font-size: 1.75rem;
      font-weight: 500;
      color: #1f1f1f;
      margin: 0 0 8px 0;
    }

    .page-header p {
      color: #5f6368;
      margin: 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 24px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: #ffffff;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1);
      border: 1px solid #e8eaed;
      display: flex;
      align-items: center;
      gap: 16px;
      position: relative;
    }

    .stat-card.total {
      border-left: 4px solid #1a73e8;
    }

    .stat-card.pending {
      border-left: 4px solid #ff9800;
    }

    .stat-card.approved {
      border-left: 4px solid #4caf50;
    }

    .stat-card.rejected {
      border-left: 4px solid #f44336;
    }

    .stat-icon {
      font-size: 2rem;
      opacity: 0.8;
    }

    .stat-info {
      flex: 1;
    }

    .stat-number {
      font-size: 2rem;
      font-weight: 500;
      color: #1f1f1f;
      line-height: 1;
    }

    .stat-label {
      font-size: 0.875rem;
      color: #5f6368;
      margin-top: 4px;
    }

    .stat-amount {
      font-size: 1.125rem;
      font-weight: 500;
      color: #1a73e8;
      text-align: right;
    }

    .overview-section {
      margin-bottom: 40px;
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .section-header h3 {
      font-size: 1.25rem;
      font-weight: 500;
      color: #1f1f1f;
      margin: 0;
    }

    .badge {
      background-color: #ea4335;
      color: white;
      font-size: 0.75rem;
      font-weight: 500;
      padding: 4px 8px;
      border-radius: 12px;
      min-width: 20px;
      text-align: center;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }

    .action-card {
      background: #ffffff;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1);
      border: 1px solid #e8eaed;
      display: flex;
      align-items: center;
      gap: 16px;
      text-decoration: none;
      color: inherit;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .action-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15), 0 12px 24px rgba(0, 0, 0, 0.15);
      text-decoration: none;
      color: inherit;
    }

    .action-icon {
      font-size: 2rem;
      opacity: 0.8;
    }

    .action-info h4 {
      font-size: 1.125rem;
      font-weight: 500;
      color: #1f1f1f;
      margin: 0 0 4px 0;
    }

    .action-info p {
      font-size: 0.875rem;
      color: #5f6368;
      margin: 0;
    }

    .alert-card {
      background: linear-gradient(135deg, #fff3e0 0%, #ffecb3 100%);
      border: 1px solid #ffcc02;
      border-radius: 8px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .alert-icon {
      font-size: 2rem;
    }

    .alert-content h4 {
      font-size: 1.125rem;
      font-weight: 500;
      color: #e65100;
      margin: 0 0 8px 0;
    }

    .alert-content p {
      color: #bf360c;
      margin: 0 0 12px 0;
    }

    .alert-action {
      background-color: #ff9800;
      color: white;
      padding: 8px 16px;
      border-radius: 4px;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.875rem;
      display: inline-block;
    }

    .alert-action:hover {
      background-color: #f57c00;
      text-decoration: none;
      color: white;
    }

    .activity-list {
      background: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1);
      border: 1px solid #e8eaed;
      overflow: hidden;
    }

    .activity-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px 24px;
      border-bottom: 1px solid #f1f3f4;
    }

    .activity-item:last-child {
      border-bottom: none;
    }

    .activity-icon {
      font-size: 1.5rem;
      opacity: 0.8;
    }

    .activity-content p {
      color: #202124;
      margin: 0 0 4px 0;
      font-weight: 500;
    }

    .activity-time {
      font-size: 0.75rem;
      color: #5f6368;
    }

    /* Mobile Styles */
    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }

      .stat-card {
        padding: 20px;
      }

      .actions-grid {
        grid-template-columns: 1fr;
      }

      .alert-card {
        flex-direction: column;
        align-items: flex-start;
        text-align: center;
      }

      .activity-item {
        padding: 16px 20px;
      }
    }
  `]
})
export class DashboardOverviewComponent implements OnInit {
  stats: DashboardStats | null = null;
  recentActivity: any[] = [];

  constructor(private requestService: RequestService) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadRecentActivity();
  }

  get isAdmin(): boolean {
    return this.requestService.isAdmin();
  }

  private loadStats(): void {
    this.requestService.getDashboardStats().subscribe({
      next: (stats) => {
        this.stats = stats;
      },
      error: (error) => {
        console.error('Failed to load dashboard stats:', error);
      }
    });
  }

  private loadRecentActivity(): void {
    // For now, we'll create some mock recent activity
    // In a real app, you'd have an activity log API
    this.recentActivity = [
      {
        type: 'request_submitted',
        message: 'New expense request submitted',
        timestamp: new Date().toISOString()
      }
    ];
  }

  getActivityIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'request_submitted': '📝',
      'request_approved': '✅',
      'request_rejected': '❌',
      'login': '🔐'
    };
    return icons[type] || '📋';
  }
}
