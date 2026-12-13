import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { WorkoutService } from '../../../core/services/workout.service';
import { WorkoutSummary } from '../../../core/models/workout.models';
import { extractErrorMessage } from '../../../core/utils/error.util';
import { workoutImage } from '../../../core/utils/workout-image.util';
import { Card, Badge, ErrorText, MutedText } from '../../../shared/ui';

@Component({
  selector: 'app-workout-list',
  imports: [RouterLink, Card, Badge, ErrorText, MutedText],
  templateUrl: './workout-list.html'
})
export class WorkoutList implements OnInit {
  protected readonly workoutImage = workoutImage;
  readonly workouts = signal<WorkoutSummary[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  constructor(private readonly workoutService: WorkoutService) {}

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
