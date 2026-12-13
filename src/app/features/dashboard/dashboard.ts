import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { WorkoutService } from '../../core/services/workout.service';
import { WorkoutSummary } from '../../core/models/workout.models';
import { extractErrorMessage } from '../../core/utils/error.util';
import { workoutImage } from '../../core/utils/workout-image.util';
import { Card, Badge, LinkButton, StatTile, ErrorText, MutedText } from '../../shared/ui';

@Component({
  selector: 'app-dashboard',
  imports: [Card, Badge, LinkButton, StatTile, ErrorText, MutedText],
  templateUrl: './dashboard.html'
})
export class Dashboard implements OnInit {
  protected readonly workoutImage = workoutImage;
  private readonly authService = inject(AuthService);
  private readonly workoutService = inject(WorkoutService);

  readonly workouts = signal<WorkoutSummary[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly firstName = computed(() => this.authService.currentUser()?.firstName ?? 'there');
  readonly greeting = computed(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  });
  readonly today = computed(() =>
    new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  );

  readonly systemCount = computed(() => this.workouts().filter((w) => w.isSystemWorkout).length);
  readonly customCount = computed(() => this.workouts().filter((w) => !w.isSystemWorkout).length);
  readonly spotlight = computed(() => this.workouts().slice(0, 4));

  ngOnInit(): void {
    this.workoutService.getWorkouts().subscribe({
      next: (workouts) => {
        this.workouts.set(workouts);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }
}
