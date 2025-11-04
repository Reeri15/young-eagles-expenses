import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RequestService, FundRequest } from './request.service';

@Component({
  selector: 'app-admin-approval',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="approval-container">
      <div class="page-header">
        <h2>Pending Approvals</h2>
        <p>Review and approve or reject expense requests</p>
      </div>

      <div class="approval-tabs">
        <button 
          (click)="selectedTab = 'pending'" 
          [class.active]="selectedTab === 'pending'"
          class="tab-btn">
          Pending ({{ pendingRequests.length }})
        </button>
        <button 
          (click)="selectedTab = 'approved'" 
          [class.active]="selectedTab === 'approved'"
          class="tab-btn">
          Approved ({{ approvedRequests.length }})
        </button>
        <button 
          (click)="selectedTab = 'rejected'" 
          [class.active]="selectedTab === 'rejected'"
          class="tab-btn">
          Rejected ({{ rejectedRequests.length }})
        </button>
      </div>

      <div class="requests-container">
        <!-- Pending Requests -->
        <div *ngIf="selectedTab === 'pending'">
          <div *ngIf="pendingRequests.length === 0" class="empty-state">
            <h3>No Pending Requests</h3>
            <p>All requests have been processed.</p>
          </div>
          
          <div *ngFor="let request of pendingRequests; trackBy: trackByRequestId" 
               class="request-card pending">
            <div class="request-header">
              <div class="request-info">
                <h3>{{ request.name }} {{ request.lastName }}</h3>
                <span class="position">{{ request.position }}</span>
              </div>
              <div class="request-amount">
                {{ request.amount | currency:'ZAR':'symbol':'1.2-2' }}
              </div>
            </div>
            
            <div class="request-details">
              <div class="detail-row">
                <span class="label">Date:</span>
                <span class="value">{{ request.date | date:'mediumDate' }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Reason:</span>
                <span class="value">{{ request.reason }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Submitted:</span>
                <span class="value">{{ request.submittedAt | date:'short' }}</span>
              </div>
            </div>
            
            <div class="request-actions">
              <button 
                (click)="approveRequest(request)"
                [disabled]="isProcessing"
                class="approve-btn">
                ✓ Approve
              </button>
              <button 
                (click)="openRejectDialog(request)"
                [disabled]="isProcessing"
                class="reject-btn">
                ✗ Reject
              </button>
            </div>
          </div>
        </div>

        <!-- Approved Requests -->
        <div *ngIf="selectedTab === 'approved'">
          <div *ngIf="approvedRequests.length === 0" class="empty-state">
            <h3>No Approved Requests</h3>
            <p>No requests have been approved yet.</p>
          </div>
          
          <div *ngFor="let request of approvedRequests; trackBy: trackByRequestId" 
               class="request-card approved">
            <div class="request-header">
              <div class="request-info">
                <h3>{{ request.name }} {{ request.lastName }}</h3>
                <span class="position">{{ request.position }}</span>
              </div>
              <div class="request-amount">
                {{ request.amount | currency:'ZAR':'symbol':'1.2-2' }}
              </div>
            </div>
            
            <div class="request-details">
              <div class="detail-row">
                <span class="label">Date:</span>
                <span class="value">{{ request.date | date:'mediumDate' }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Reason:</span>
                <span class="value">{{ request.reason }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Approved by:</span>
                <span class="value">{{ request.approvedBy }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Approved on:</span>
                <span class="value">{{ request.approvedAt | date:'short' }}</span>
              </div>
            </div>
            
            <div class="status-badge approved">Approved</div>
          </div>
        </div>

        <!-- Rejected Requests -->
        <div *ngIf="selectedTab === 'rejected'">
          <div *ngIf="rejectedRequests.length === 0" class="empty-state">
            <h3>No Rejected Requests</h3>
            <p>No requests have been rejected yet.</p>
          </div>
          
          <div *ngFor="let request of rejectedRequests; trackBy: trackByRequestId" 
               class="request-card rejected">
            <div class="request-header">
              <div class="request-info">
                <h3>{{ request.name }} {{ request.lastName }}</h3>
                <span class="position">{{ request.position }}</span>
              </div>
              <div class="request-amount">
                {{ request.amount | currency:'ZAR':'symbol':'1.2-2' }}
              </div>
            </div>
            
            <div class="request-details">
              <div class="detail-row">
                <span class="label">Date:</span>
                <span class="value">{{ request.date | date:'mediumDate' }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Reason:</span>
                <span class="value">{{ request.reason }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Rejected by:</span>
                <span class="value">{{ request.approvedBy }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Rejection reason:</span>
                <span class="value">{{ request.rejectionReason }}</span>
              </div>
            </div>
            
            <div class="status-badge rejected">Rejected</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Rejection Dialog -->
    <div *ngIf="showRejectDialog" class="dialog-overlay" (click)="closeRejectDialog()">
      <div class="dialog" (click)="$event.stopPropagation()">
        <div class="dialog-header">
          <h3>Reject Request</h3>
          <button class="close-btn" (click)="closeRejectDialog()">×</button>
        </div>
        
        <div class="dialog-content">
          <p>Are you sure you want to reject this request from 
             <strong>{{ selectedRequest?.name }} {{ selectedRequest?.lastName }}</strong>?</p>
          
          <div class="input-group">
            <label for="rejectionReason">Reason for rejection:</label>
            <textarea 
              id="rejectionReason"
              [(ngModel)]="rejectionReason"
              name="rejectionReason"
              placeholder="Please provide a reason for rejection..."
              rows="4"
              required></textarea>
          </div>
        </div>
        
        <div class="dialog-actions">
          <button class="cancel-btn" (click)="closeRejectDialog()">Cancel</button>
          <button 
            class="confirm-reject-btn"
            [disabled]="!rejectionReason.trim() || isProcessing"
            (click)="confirmReject()">
            Reject Request
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .approval-container {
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

    .approval-tabs {
      display: flex;
      border-bottom: 2px solid #e8eaed;
      margin-bottom: 32px;
    }

    .tab-btn {
      padding: 12px 24px;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      color: #5f6368;
      border-bottom: 2px solid transparent;
      transition: color 0.2s, border-color 0.2s;
    }

    .tab-btn:hover {
      color: #1a73e8;
    }

    .tab-btn.active {
      color: #1a73e8;
      border-bottom-color: #1a73e8;
    }

    .requests-container {
      display: grid;
      gap: 20px;
    }

    .request-card {
      background: #ffffff;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1), 0 8px 16px rgba(0, 0, 0, 0.1);
      border: 1px solid #e8eaed;
      position: relative;
    }

    .request-card.pending {
      border-left: 4px solid #ff9800;
    }

    .request-card.approved {
      border-left: 4px solid #4caf50;
    }

    .request-card.rejected {
      border-left: 4px solid #f44336;
    }

    .request-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 20px;
    }

    .request-info h3 {
      font-size: 1.25rem;
      font-weight: 500;
      color: #1f1f1f;
      margin: 0 0 4px 0;
    }

    .position {
      font-size: 0.875rem;
      color: #5f6368;
      background: #f1f3f4;
      padding: 4px 12px;
      border-radius: 12px;
    }

    .request-amount {
      font-size: 1.5rem;
      font-weight: 500;
      color: #1a73e8;
    }

    .request-details {
      display: grid;
      gap: 12px;
      margin-bottom: 24px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .detail-row .label {
      font-weight: 500;
      color: #5f6368;
      min-width: 120px;
    }

    .detail-row .value {
      color: #202124;
      text-align: right;
      flex: 1;
    }

    .request-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }

    .approve-btn {
      padding: 10px 20px;
      background-color: #34a853;
      color: white;
      border: none;
      border-radius: 4px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .approve-btn:hover:not(:disabled) {
      background-color: #2d7d3a;
    }

    .reject-btn {
      padding: 10px 20px;
      background-color: #ea4335;
      color: white;
      border: none;
      border-radius: 4px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .reject-btn:hover:not(:disabled) {
      background-color: #d33b2c;
    }

    .approve-btn:disabled,
    .reject-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .status-badge {
      position: absolute;
      top: 16px;
      right: 16px;
      padding: 6px 12px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
    }

    .status-badge.approved {
      background-color: #e8f5e8;
      color: #2e7d32;
    }

    .status-badge.rejected {
      background-color: #fce8e6;
      color: #c62828;
    }

    .empty-state {
      text-align: center;
      padding: 64px 32px;
      color: #5f6368;
    }

    .empty-state h3 {
      font-size: 1.25rem;
      font-weight: 400;
      color: #3c4043;
      margin: 0 0 12px 0;
    }

    /* Dialog Styles */
    .dialog-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
    }

    .dialog {
      background: white;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      max-width: 500px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px;
      border-bottom: 1px solid #e8eaed;
    }

    .dialog-header h3 {
      font-size: 1.25rem;
      font-weight: 500;
      color: #1f1f1f;
      margin: 0;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #5f6368;
      padding: 4px;
    }

    .dialog-content {
      padding: 24px;
    }

    .input-group {
      margin-top: 20px;
    }

    .input-group label {
      display: block;
      font-weight: 500;
      color: #202124;
      margin-bottom: 8px;
    }

    .input-group textarea {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid #dadce0;
      border-radius: 4px;
      font-family: inherit;
      font-size: 1rem;
      resize: vertical;
      min-height: 100px;
    }

    .input-group textarea:focus {
      outline: none;
      border-color: #1a73e8;
      box-shadow: 0 0 0 1px #1a73e8;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 24px;
      border-top: 1px solid #e8eaed;
    }

    .cancel-btn {
      padding: 10px 20px;
      background: none;
      border: 1px solid #dadce0;
      border-radius: 4px;
      color: #5f6368;
      cursor: pointer;
      font-weight: 500;
    }

    .confirm-reject-btn {
      padding: 10px 20px;
      background-color: #ea4335;
      color: white;
      border: none;
      border-radius: 4px;
      font-weight: 500;
      cursor: pointer;
    }

    .confirm-reject-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    /* Mobile Styles */
    @media (max-width: 768px) {
      .request-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .detail-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
      }

      .detail-row .value {
        text-align: left;
      }

      .request-actions {
        justify-content: stretch;
      }

      .approve-btn,
      .reject-btn {
        flex: 1;
      }

      .approval-tabs {
        overflow-x: auto;
      }

      .tab-btn {
        white-space: nowrap;
        min-width: 120px;
      }
    }
  `]
})
export class AdminApprovalComponent implements OnInit {
  selectedTab: 'pending' | 'approved' | 'rejected' = 'pending';
  pendingRequests: FundRequest[] = [];
  approvedRequests: FundRequest[] = [];
  rejectedRequests: FundRequest[] = [];
  
  showRejectDialog = false;
  selectedRequest: FundRequest | null = null;
  rejectionReason = '';
  isProcessing = false;

  constructor(private requestService: RequestService) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    // Load pending requests
    this.requestService.getRequestsByStatus('pending').subscribe({
      next: (requests) => {
        this.pendingRequests = requests;
      },
      error: (error) => {
        console.error('Failed to load pending requests:', error);
      }
    });

    // Load approved requests
    this.requestService.getRequestsByStatus('approved').subscribe({
      next: (requests) => {
        this.approvedRequests = requests;
      },
      error: (error) => {
        console.error('Failed to load approved requests:', error);
      }
    });

    // Load rejected requests
    this.requestService.getRequestsByStatus('rejected').subscribe({
      next: (requests) => {
        this.rejectedRequests = requests;
      },
      error: (error) => {
        console.error('Failed to load rejected requests:', error);
      }
    });
  }

  approveRequest(request: FundRequest): void {
    if (!request.id) return;

    this.isProcessing = true;
    const currentUser = this.requestService.getCurrentUser();
    
    this.requestService.approveRequest(request.id, currentUser?.name || 'Finance Manager')
      .subscribe({
        next: () => {
          this.loadRequests(); // Refresh all lists
          this.isProcessing = false;
        },
        error: (error) => {
          console.error('Failed to approve request:', error);
          alert('Failed to approve request. Please try again.');
          this.isProcessing = false;
        }
      });
  }

  openRejectDialog(request: FundRequest): void {
    this.selectedRequest = request;
    this.rejectionReason = '';
    this.showRejectDialog = true;
  }

  closeRejectDialog(): void {
    this.showRejectDialog = false;
    this.selectedRequest = null;
    this.rejectionReason = '';
  }

  confirmReject(): void {
    if (!this.selectedRequest?.id || !this.rejectionReason.trim()) return;

    this.isProcessing = true;
    const currentUser = this.requestService.getCurrentUser();
    
    this.requestService.rejectRequest(
      this.selectedRequest.id, 
      currentUser?.name || 'Finance Manager',
      this.rejectionReason.trim()
    ).subscribe({
      next: () => {
        this.loadRequests(); // Refresh all lists
        this.closeRejectDialog();
        this.isProcessing = false;
      },
      error: (error) => {
        console.error('Failed to reject request:', error);
        alert('Failed to reject request. Please try again.');
        this.isProcessing = false;
      }
    });
  }

  trackByRequestId(index: number, request: FundRequest): number {
    return request.id || index;
  }
}
