
import { Routes } from '@angular/router';
import { LoginComponent } from './login.component';
import { DashboardComponent } from './dashboard.component';
import { ExpenseTrackerComponent } from './expense-tracker.component';
import { AdminApprovalComponent } from './admin-approval.component';
import { DashboardOverviewComponent } from './dashboard-overview.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { 
    path: 'dashboard', 
    component: DashboardComponent,
    children: [
      { path: '', redirectTo: 'overview', pathMatch: 'full' },
      { path: 'overview', component: DashboardOverviewComponent },
      { path: 'requests', component: ExpenseTrackerComponent },
      { path: 'history', component: ExpenseTrackerComponent },
      { path: 'admin', component: AdminApprovalComponent }
    ]
  },
  { path: '**', redirectTo: '/login' }
];
