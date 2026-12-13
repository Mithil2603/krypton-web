import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ExerciseDetail, ExerciseSummary } from '../models/exercise.models';

@Injectable({ providedIn: 'root' })
export class ExerciseService {
  private readonly http = inject(HttpClient);

  getExercises(): Observable<ExerciseSummary[]> {
    return this.http.get<ExerciseSummary[]>(`${environment.apiUrl}/exercise`);
  }

  getExerciseById(id: number): Observable<ExerciseDetail> {
    return this.http.get<ExerciseDetail>(`${environment.apiUrl}/exercise/${id}`);
  }
}
