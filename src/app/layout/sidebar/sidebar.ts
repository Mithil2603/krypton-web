import { Component, inject, output } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Brand } from '../../shared/ui';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, Brand],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly navigated = output<void>();

  protected initials(): string {
    const name = this.authService.currentUser()?.firstName ?? '';
    return name.slice(0, 2).toUpperCase() || '?';
  }

  protected isAdmin(): boolean {
    const role = this.authService.currentUser()?.role;
    return role === 'Admin' || role === 'SuperAdmin';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }
}
