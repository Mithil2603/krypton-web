import { Component } from '@angular/core';
import { Brand } from '../../../shared/ui';

@Component({
  selector: 'app-auth-shell',
  imports: [Brand],
  templateUrl: './auth-shell.html',
  styleUrl: './auth-shell.css'
})
export class AuthShell {
  protected readonly features = [
    'Programs for home, the gym, or whatever equipment you have',
    'One-tap set logging with built-in rest timers',
    'Picks up exactly where your last session left off'
  ];
}
