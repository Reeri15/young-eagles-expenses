import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RequestService } from './request.service';

@Component({
  selector: 'app-request-funds',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './request-funds.component.html',
  styleUrls: ['./request-funds.component.css']
})
export class RequestFundsComponent {
  request = {
    name: '',
    lastName: '',
    position: '',
    amount: '',
    reason: '',
    date: ''
  };
  submitted = false;

  constructor(private router: Router, private requestService: RequestService) {}

  get isDateSelected(): boolean {
    return !!this.request.date;
  }

  get minAllowedDate(): string {
    const now = new Date();
    // one month ago
    const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    return monthAgo.toISOString().split('T')[0];
  }

  get maxAllowedDate(): string {
    // today
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  isFormValid(): boolean {
    // Check required basic fields
    const basicFields = this.request.name?.trim() && 
                       this.request.lastName?.trim() && 
                       this.request.position?.trim() && 
                       this.request.date;
    
    // Check conditional fields (only required if date is selected)
    const conditionalFields = !this.isDateSelected || 
                             (this.request.amount && 
                              parseFloat(this.request.amount) > 0 && 
                              this.request.reason?.trim());
    
    return !!(basicFields && conditionalFields);
  }

  private validateForm(): boolean {
    if (!this.request.name?.trim()) {
      alert('First name is required');
      return false;
    }
    if (!this.request.lastName?.trim()) {
      alert('Last name is required');
      return false;
    }
    if (!this.request.position?.trim()) {
      alert('Position is required');
      return false;
    }
    if (!this.request.date) {
      alert('Please select a date');
      return false;
    }
    const selected = new Date(this.request.date);
    const min = new Date(this.minAllowedDate);
    const max = new Date(this.maxAllowedDate);
    if (selected < min) {
      alert('Date cannot be older than one month.');
      return false;
    }
    if (selected > max) {
      alert('Date cannot be in the future.');
      return false;
    }
    return true;
  }

  submitRequest() {
    if (!this.validateForm()) return;
    this.submitted = true;
    this.requestService.addRequest(this.request).subscribe({
      next: () => {
        this.router.navigate(['/expenses']);
      },
      error: () => {
        alert('Failed to submit request. Please try again.');
      }
    });
  }
}
