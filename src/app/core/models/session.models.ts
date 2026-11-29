export type SessionStatus = 'InProgress' | 'Completed' | 'Abandoned';

export interface StartSessionRequest {
  workoutId: number;
}

export interface SessionResponse {
  id: number;
  workoutId: number;
  startedAt: string;
  status: SessionStatus;
}

export interface SessionLogRequest {
  exerciseId: number;
  setNumber: number;
  reps?: number | null;
  weightKg?: number | null;
  durationSeconds?: number | null;
}

export interface SessionLogResponse {
  id: number;
  exerciseId: number;
  setNumber: number;
  reps: number | null;
  weightKg: number | null;
  durationSeconds: number | null;
}

export interface CompleteSessionResponse {
  id: number;
  status: SessionStatus;
  completedAt: string | null;
  durationSeconds: number;
  totalSets: number;
  totalReps: number;
  totalVolumeKg: number;
}

export interface PreviousExerciseLog {
  exerciseId: number;
  sessionId: number;
  completedAt: string;
  sets: SessionLogResponse[];
}

export interface SessionDetailResponse {
  id: number;
  workoutId: number;
  status: SessionStatus;
  startedAt: string;
  completedAt: string | null;
  durationSeconds: number;
  totalSets: number;
  totalReps: number;
  totalVolumeKg: number;
  setLogs: SessionLogResponse[];
  previousValues: PreviousExerciseLog[];
}

export interface SwapExerciseRequest {
  originalExerciseId: number;
  newExerciseId: number;
}

export interface SwapExerciseResponse {
  id: number;
  sessionId: number;
  originalExerciseId: number;
  newExerciseId: number;
  swappedAt: string;
}
