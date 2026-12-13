import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { WorkoutService } from '../../../core/services/workout.service';
import { SessionService } from '../../../core/services/session.service';
import { WorkoutDetail as WorkoutDetailModel } from '../../../core/models/workout.models';
import { extractErrorMessage } from '../../../core/utils/error.util';
import { workoutImage } from '../../../core/utils/workout-image.util';
import { Card, Button, ErrorText, MutedText, LinkButton } from '../../../shared/ui';

@Component({
  selector: 'app-workout-detail',
  imports: [Card, Button, ErrorText, MutedText, LinkButton],
  templateUrl: './workout-detail.html'
})
export class WorkoutDetail implements OnInit {
  protected readonly workoutImage = workoutImage;
  readonly workout = signal<WorkoutDetailModel | null>(null);
  readonly loading = signal(true);
  readonly starting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly workoutService: WorkoutService,
    private readonly sessionService: SessionService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.workoutService.getWorkoutById(id).subscribe({
      next: (workout) => {
        this.workout.set(workout);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  startSession(): void {
    const workout = this.workout();
    if (!workout || this.starting()) {
      return;
    }

    this.starting.set(true);
    this.errorMessage.set(null);

    this.sessionService.startSession({ workoutId: workout.id }).subscribe({
      next: (session) => this.router.navigate(['/app/sessions', session.id]),
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(extractErrorMessage(err));
        this.starting.set(false);
      }
    });
  }
}
