export interface WorkoutSummary {
  id: number;
  name: string;
  location: string | null;
  estimatedMinutes: number;
  isSystemWorkout: boolean;
}

export interface WorkoutExercise {
  id: number;
  exerciseId: number;
  exerciseName: string;
  orderIndex: number;
  sets: number;
  reps: number | null;
  durationSeconds: number | null;
  restSeconds: number;
}

export interface WorkoutDetail {
  id: number;
  name: string;
  location: string | null;
  estimatedMinutes: number;
  isSystemWorkout: boolean;
  exercises: WorkoutExercise[];
}
