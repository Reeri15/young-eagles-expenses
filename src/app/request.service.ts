import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FundRequest {
  id?: number;
  name: string;
  lastName: string;
  position: string;
  amount: string;
  reason: string;
  date: string;
  status?: 'pending' | 'approved' | 'rejected';
  submittedAt?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface User {
  id: number;
  username: string;
  role: string;
  name: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  message?: string;
}

export interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  totalApprovedAmount: number;
  totalPendingAmount: number;
}

@Injectable({ providedIn: 'root' })
export class RequestService {
  private apiUrl = 'http://localhost:3000/api';
  private currentUser: User | null = null;

  constructor(private http: HttpClient) {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      this.currentUser = JSON.parse(savedUser);
    }
  }

  // Authentication methods
  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, { username, password });
  }

  logout(): void {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
  }

  setCurrentUser(user: User, token: string): void {
    this.currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('authToken', token);
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'admin';
  }

  // Request methods
  getRequests(): Observable<FundRequest[]> {
    return this.http.get<FundRequest[]>(`${this.apiUrl}/requests`);
  }

  getRequestsByStatus(status: string): Observable<FundRequest[]> {
    return this.http.get<FundRequest[]>(`${this.apiUrl}/requests/status/${status}`);
  }

  addRequest(request: FundRequest): Observable<FundRequest> {
    return this.http.post<FundRequest>(`${this.apiUrl}/requests`, request);
  }

  approveRequest(id: number, approvedBy: string): Observable<FundRequest> {
    return this.http.put<FundRequest>(`${this.apiUrl}/requests/${id}/approve`, { approvedBy });
  }

  rejectRequest(id: number, rejectedBy: string, rejectionReason: string): Observable<FundRequest> {
    return this.http.put<FundRequest>(`${this.apiUrl}/requests/${id}/reject`, { rejectedBy, rejectionReason });
  }

  // Dashboard methods
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.apiUrl}/dashboard/stats`);
  }
}
