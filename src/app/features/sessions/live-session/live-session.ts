import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { SessionService } from '../../../core/services/session.service';
import { WorkoutService } from '../../../core/services/workout.service';
import { SessionDetailResponse } from '../../../core/models/session.models';
import { WorkoutDetail } from '../../../core/models/workout.models';
import { extractErrorMessage } from '../../../core/utils/error.util';
import { Card, Button, StatusPill, FormField, ErrorText, MutedText } from '../../../shared/ui';

@Component({
  selector: 'app-live-session',
  imports: [ReactiveFormsModule, DatePipe, Card, Button, StatusPill, FormField, ErrorText, MutedText],
  templateUrl: './live-session.html'
})
export class LiveSession implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sessionService = inject(SessionService);
  private readonly workoutService = inject(WorkoutService);

  private sessionId = 0;

  readonly session = signal<SessionDetailResponse | null>(null);
  readonly workout = signal<WorkoutDetail | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);

  readonly logging = signal(false);
  readonly swapping = signal(false);
  readonly finishing = signal(false);

  readonly isInProgress = computed(() => this.session()?.status === 'InProgress');

  readonly logForm = this.fb.group({
    exerciseId: [0, [Validators.required, Validators.min(1)]],
    setNumber: [1, [Validators.required, Validators.min(1)]],
    reps: [null as number | null],
    weightKg: [null as number | null],
    durationSeconds: [null as number | null]
  });

  readonly swapForm = this.fb.group({
    originalExerciseId: [0, [Validators.required, Validators.min(1)]],
    newExerciseId: [0, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.sessionId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadSession();
  }

  exerciseName(exerciseId: number): string {
    return (
      this.workout()?.exercises.find((e) => e.exerciseId === exerciseId)?.exerciseName ??
      `Exercise #${exerciseId}`
    );
  }

  onExerciseChange(exerciseId: string): void {
    const id = Number(exerciseId);
    const loggedCount = this.session()?.setLogs.filter((s) => s.exerciseId === id).length ?? 0;
    this.logForm.patchValue({ exerciseId: id, setNumber: loggedCount + 1 });
  }

  submitLogSet(): void {
    if (this.logForm.invalid || this.logging()) {
      return;
    }

    this.logging.set(true);
    this.actionError.set(null);

    const value = this.logForm.getRawValue();

    this.sessionService
      .logSet(this.sessionId, {
        exerciseId: value.exerciseId!,
        setNumber: value.setNumber!,
        reps: value.reps,
        weightKg: value.weightKg,
        durationSeconds: value.durationSeconds
      })
      .subscribe({
        next: () => {
          this.logging.set(false);
          this.loadSession(false);
        },
        error: (err: HttpErrorResponse) => {
          this.actionError.set(extractErrorMessage(err));
          this.logging.set(false);
        }
      });
  }

  submitSwap(): void {
    if (this.swapForm.invalid || this.swapping()) {
      return;
    }

    this.swapping.set(true);
    this.actionError.set(null);

    const value = this.swapForm.getRawValue();

    this.sessionService
      .swapExercise(this.sessionId, {
        originalExerciseId: value.originalExerciseId!,
        newExerciseId: value.newExerciseId!
      })
      .subscribe({
        next: () => {
          this.swapping.set(false);
          this.swapForm.reset({ originalExerciseId: 0, newExerciseId: 0 });
        },
        error: (err: HttpErrorResponse) => {
          this.actionError.set(extractErrorMessage(err));
          this.swapping.set(false);
        }
      });
  }

  completeSession(): void {
    this.finish(() => this.sessionService.completeSession(this.sessionId));
  }

  abandonSession(): void {
    this.finish(() => this.sessionService.abandonSession(this.sessionId));
  }

  private finish(action: () => ReturnType<SessionService['completeSession']>): void {
    if (this.finishing()) {
      return;
    }

    this.finishing.set(true);
    this.actionError.set(null);

    action().subscribe({
      next: () => this.loadSession(false),
      error: (err: HttpErrorResponse) => {
        this.actionError.set(extractErrorMessage(err));
        this.finishing.set(false);
      }
    });
  }

  private loadSession(showSpinner = true): void {
    if (showSpinner) {
      this.loading.set(true);
    }

    this.sessionService.getSessionById(this.sessionId).subscribe({
      next: (session) => {
        this.session.set(session);
        this.finishing.set(false);

        if (!this.workout()) {
          this.workoutService.getWorkoutById(session.workoutId).subscribe({
            next: (workout) => {
              this.workout.set(workout);
              this.loading.set(false);
            },
            error: (err: HttpErrorResponse) => {
              this.errorMessage.set(extractErrorMessage(err));
              this.loading.set(false);
            }
          });
        } else {
          this.loading.set(false);
        }
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(extractErrorMessage(err));
        this.loading.set(false);
        this.finishing.set(false);
      }
    });
  }
}
