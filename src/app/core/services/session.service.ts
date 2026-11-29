import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CompleteSessionResponse,
  SessionDetailResponse,
  SessionLogRequest,
  SessionLogResponse,
  SessionResponse,
  StartSessionRequest,
  SwapExerciseRequest,
  SwapExerciseResponse
} from '../models/session.models';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly baseUrl = `${environment.apiUrl}/session`;

  constructor(private readonly http: HttpClient) {}

  startSession(request: StartSessionRequest): Observable<SessionResponse> {
    return this.http.post<SessionResponse>(`${this.baseUrl}/start`, request);
  }

  logSet(sessionId: number, request: SessionLogRequest): Observable<SessionLogResponse> {
    return this.http.post<SessionLogResponse>(`${this.baseUrl}/${sessionId}/sets`, request);
  }

  completeSession(sessionId: number): Observable<CompleteSessionResponse> {
    return this.http.post<CompleteSessionResponse>(`${this.baseUrl}/${sessionId}/complete`, {});
  }

  abandonSession(sessionId: number): Observable<CompleteSessionResponse> {
    return this.http.post<CompleteSessionResponse>(`${this.baseUrl}/${sessionId}/abandon`, {});
  }

  getSessionById(sessionId: number): Observable<SessionDetailResponse> {
    return this.http.get<SessionDetailResponse>(`${this.baseUrl}/${sessionId}`);
  }

  swapExercise(sessionId: number, request: SwapExerciseRequest): Observable<SwapExerciseResponse> {
    return this.http.post<SwapExerciseResponse>(`${this.baseUrl}/${sessionId}/swap`, request);
  }
}
