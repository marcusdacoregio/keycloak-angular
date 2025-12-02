import { Component, inject, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, timer } from 'rxjs';
import Keycloak from 'keycloak-js';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Book } from '../../models/book.model';
import { HasRolesDirective } from 'keycloak-angular';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
  imports: [CommonModule, FormsModule, HasRolesDirective]
})
export class HomeComponent implements OnDestroy {
  private copyMessageSubject = new BehaviorSubject<string | null>(null);
  private keycloak = inject(Keycloak);
  private apiUrl = 'http://localhost:8181';
  private http = inject(HttpClient);
  copyMessage$ = this.copyMessageSubject.asObservable(); // Expose as Observable
  token = signal<string>('');

  copyToClipboard(text: string): void {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        this.copyMessageSubject.next(`"${text}" copied to clipboard!`);
        timer(3000).subscribe(() => this.copyMessageSubject.next(null));
      })
      .catch((err) => {
        this.copyMessageSubject.next('Failed to copy text. Please try again.');
      });
  }

  ngOnDestroy(): void {
    this.copyMessageSubject.complete();
  }

  showToken(): void {
    this.token.set(this.keycloak.token);
  }

  withdrawal(amount: number): void {
    this.http.post<any>(`${this.apiUrl}/api/withdrawal`, { amount })
      .subscribe({
        next: (res) => {
          alert(res.message);
          console.log(res);
        },
        error: (err) => {
          alert('Withdrawal failed');
          console.error(err);
        }
      })
  }
}
