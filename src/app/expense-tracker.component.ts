import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { RequestService, FundRequest } from './request.service';

@Component({
  selector: 'app-expense-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  templateUrl: './expense-tracker.component.html',
  styleUrls: ['./expense-tracker.component.css']
})
export class ExpenseTrackerComponent implements OnInit {
  requests: FundRequest[] = [];
  request = {
    name: '',
    lastName: '',
    position: '',
    amount: '',
    reason: '',
    date: ''
  };
  submitted = false;

  constructor(private requestService: RequestService) {}

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.requestService.getRequests().subscribe({
      next: (data) => {
        this.requests = data;
      },
      error: () => {
        alert('Failed to load requests.');
      }
    });
  }

  submitRequest() {
    this.requestService.addRequest(this.request).subscribe({
      next: () => {
        this.submitted = true;
        this.loadRequests();
      },
      error: (error) => {
        console.error('Failed to submit request:', error);
        alert('Failed to submit request. Please try again.');
        this.submitted = false;
      }
    });
  }

  resetForm() {
    this.submitted = false;
    this.request = {
      name: '',
      lastName: '',
      position: '',
      amount: '',
      reason: '',
      date: ''
    };
  }

  get total() {
    return this.requests.reduce((sum, r) => sum + Number(r.amount), 0);
  }

  trackByRequestId(index: number, request: FundRequest): number {
    return request.id || index;
  }
}
