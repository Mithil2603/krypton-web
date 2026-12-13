import { Equipment, ExerciseCategory, MediaAngle, MediaType } from './exercise.models';

export interface ExerciseMedia {
  id: number;
  exerciseId: number;
  type: MediaType;
  url: string;
  posterUrl: string | null;
  sortOrder: number;
  durationSeconds: number | null;
  angle: MediaAngle;
  sourceName: string;
  sourceUrl: string | null;
  license: string;
  creator: string | null;
  isPrimary: boolean;
}

export interface MissingVideoExercise {
  id: number;
  name: string;
  category: ExerciseCategory;
  equipment: Equipment;
}

export interface PagedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface LinkExerciseMediaRequest {
  url: string;
  posterUrl?: string | null;
  durationSeconds?: number | null;
  angle: MediaAngle;
  sourceName: string;
  sourceUrl?: string | null;
  license: string;
  creator?: string | null;
  isPrimary: boolean;
}

export interface UploadExerciseMediaMeta {
  sourceName: string;
  sourceUrl?: string | null;
  license: string;
  creator?: string | null;
  angle: MediaAngle;
  isPrimary: boolean;
}
