import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WorkoutDetail, WorkoutSummary } from '../models/workout.models';

@Injectable({ providedIn: 'root' })
export class WorkoutService {
  constructor(private readonly http: HttpClient) {}

  getWorkouts(): Observable<WorkoutSummary[]> {
    return this.http.get<WorkoutSummary[]>(`${environment.apiUrl}/workout`);
  }

  getWorkoutById(id: number): Observable<WorkoutDetail> {
    return this.http.get<WorkoutDetail>(`${environment.apiUrl}/workout/${id}`);
  }
}
