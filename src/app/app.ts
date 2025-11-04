
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { ExpenseTrackerComponent } from './expense-tracker.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, ExpenseTrackerComponent],
  template: `<app-expense-tracker />`,
  styleUrl: './app.css'
})
export class App {
  title = 'young-eagles-expenses';
}
