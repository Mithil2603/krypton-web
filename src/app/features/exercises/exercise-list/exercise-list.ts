import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ExerciseService } from '../../../core/services/exercise.service';
import { ExerciseDetail, ExerciseSummary } from '../../../core/models/exercise.models';
import { extractErrorMessage } from '../../../core/utils/error.util';
import { Badge, Card, ErrorText, ExerciseDemoPlayer, MutedText } from '../../../shared/ui';

@Component({
  selector: 'app-exercise-list',
  imports: [RouterLink, Card, Badge, ErrorText, MutedText, ExerciseDemoPlayer],
  templateUrl: './exercise-list.html'
})
export class ExerciseList implements OnInit {
  private readonly exerciseService = inject(ExerciseService);

  readonly exercises = signal<ExerciseSummary[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  protected readonly hoverDemos = signal<Map<number, ExerciseDetail>>(new Map());

  ngOnInit(): void {
    this.exerciseService.getExercises().subscribe({
      next: (exercises) => {
        this.exercises.set(exercises);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  onCardHover(exercise: ExerciseSummary): void {
    if (!exercise.hasVideo || this.hoverDemos().has(exercise.id)) {
      return;
    }

    this.exerciseService.getExerciseById(exercise.id).subscribe({
      next: (detail) => {
        this.hoverDemos.update((map) => {
          const next = new Map(map);
          next.set(exercise.id, detail);
          return next;
        });
      },
      // Hover preview is a nice-to-have - a failed fetch just means the preview never appears.
      error: () => {}
    });
  }
}
