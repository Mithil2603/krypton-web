import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ExerciseService } from '../../../core/services/exercise.service';
import { ExerciseDetail as ExerciseDetailModel } from '../../../core/models/exercise.models';
import { extractErrorMessage } from '../../../core/utils/error.util';
import { Card, ErrorText, ExerciseDemoPlayer, MutedText } from '../../../shared/ui';

@Component({
  selector: 'app-exercise-detail',
  imports: [Card, ErrorText, MutedText, ExerciseDemoPlayer],
  templateUrl: './exercise-detail.html'
})
export class ExerciseDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly exerciseService = inject(ExerciseService);

  readonly exercise = signal<ExerciseDetailModel | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.exerciseService.getExerciseById(id).subscribe({
      next: (exercise) => {
        this.exercise.set(exercise);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(extractErrorMessage(err));
        this.loading.set(false);
      }
    });
  }
}
