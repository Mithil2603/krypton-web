import { Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Brand, LinkButton } from '../../shared/ui';

interface FormCue {
  name: string;
  good: string;
  bad: string;
}

@Component({
  selector: 'app-landing',
  imports: [Brand, LinkButton],
  templateUrl: './landing.html',
  styleUrl: './landing.css'
})
export class Landing {
  protected readonly authService = inject(AuthService);

  protected scrollToSection(event: Event, id: string): void {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected readonly cues: FormCue[] = [
    {
      name: 'Squat',
      good: 'Knees follow your toes. Sit back like there’s a chair behind you.',
      bad: 'Knees caving inward as you stand up. Your joints pay for it.'
    },
    {
      name: 'Push-up',
      good: 'Elbows at about 45°. Body in one straight line, head to heels.',
      bad: 'Elbows flared out wide and hips sagging toward the floor.'
    },
    {
      name: 'Deadlift',
      good: 'Push the floor away. Bar stays close, back stays flat.',
      bad: 'Yanking the bar with a rounded back. Ego lifts, back pays.'
    }
  ];

  protected readonly flipped = signal<boolean[]>(this.cues.map(() => false));

  protected flip(index: number): void {
    this.flipped.update((state) => state.map((value, i) => (i === index ? !value : value)));
  }

  protected readonly rep = signal(7);

  protected nextRep(): void {
    this.rep.update((r) => (r >= 15 ? 1 : r + 1));
  }

  private readonly weekBase = [
    { day: 'MON', label: 'Push', kind: 'done' },
    { day: 'TUE', label: 'Rest', kind: 'rest' },
    { day: 'WED', label: 'Legs', kind: 'plain' },
    { day: 'THU', label: 'Pull', kind: 'plain' },
    { day: 'FRI', label: 'Rest', kind: 'rest' },
    { day: 'SAT', label: 'Full body', kind: 'plain' },
    { day: 'SUN', label: 'Rest', kind: 'rest' }
  ];

  private readonly weekMoved = [
    { day: 'MON', label: 'Push', kind: 'done' },
    { day: 'TUE', label: 'Rest', kind: 'rest' },
    { day: 'WED', label: 'Missed', kind: 'missed' },
    { day: 'THU', label: 'Legs', kind: 'moved' },
    { day: 'FRI', label: 'Pull', kind: 'moved' },
    { day: 'SAT', label: 'Full body', kind: 'plain' },
    { day: 'SUN', label: 'Rest', kind: 'rest' }
  ];

  protected readonly skipped = signal(false);
  protected readonly week = computed(() => (this.skipped() ? this.weekMoved : this.weekBase));
  protected readonly skipLabel = computed(() => (this.skipped() ? 'Reset the week' : 'Skip Wednesday'));

  protected toggleSkip(): void {
    this.skipped.update((v) => !v);
  }
}
