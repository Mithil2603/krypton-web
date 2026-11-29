import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../core/services/auth.service';
import { extractErrorMessage } from '../../../core/utils/error.util';
import { Card, Button, FormField, ErrorText } from '../../../shared/ui';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, Card, Button, FormField, ErrorText],
  templateUrl: './register.html'
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = this.fb.group({
    firstName: ['', [Validators.required]],
    lastName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  submit(): void {
    if (this.form.invalid || this.submitting()) {
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.authService
      .register({
        firstName: this.form.value.firstName!,
        lastName: this.form.value.lastName || undefined,
        email: this.form.value.email!,
        passwordHash: this.form.value.password!
      })
      .subscribe({
        next: () => this.router.navigateByUrl('/workouts'),
        error: (err: HttpErrorResponse) => {
          this.errorMessage.set(extractErrorMessage(err));
          this.submitting.set(false);
        }
      });
  }
}
