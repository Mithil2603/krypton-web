import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  selector: 'app-portal-shell',
  imports: [RouterOutlet, Sidebar],
  templateUrl: './portal-shell.html',
  styleUrl: './portal-shell.css'
})
export class PortalShell {
  readonly sidebarOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
