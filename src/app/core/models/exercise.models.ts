export type ExerciseCategory =
  | 'Strength'
  | 'Cardio'
  | 'Flexibility'
  | 'OlympicWeightlifting'
  | 'Plyometrics'
  | 'Powerlifting'
  | 'Strongman';

export type MuscleGroup = 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Core' | 'FullBody';

export type Equipment =
  | 'Bodyweight'
  | 'Dumbbell'
  | 'Barbell'
  | 'Machine'
  | 'None'
  | 'Bands'
  | 'Cable'
  | 'EZCurlBar'
  | 'ExerciseBall'
  | 'FoamRoll'
  | 'Kettlebells'
  | 'MedicineBall'
  | 'Other';

export type TrackingType = 'Reps' | 'RepsAndWeight' | 'Time';

export type ExerciseLevel = 'Beginner' | 'Intermediate' | 'Expert';

export type MediaAngle = 'Front' | 'Side' | 'Other';

export type MediaType = 'Video' | 'Image';

export interface ExerciseDemoVideo {
  url: string;
  posterUrl: string | null;
  angle: MediaAngle;
  credit: string;
  creditUrl: string | null;
}

export interface ExerciseDemo {
  kind: 'video' | 'images';
  video: ExerciseDemoVideo | null;
  images: string[];
  credit: string | null;
  creditUrl: string | null;
}

export interface ExerciseSummary {
  id: number;
  name: string;
  category: ExerciseCategory;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  hasVideo: boolean;
  thumbnail: string | null;
}

export interface ExerciseDetail {
  id: number;
  name: string;
  category: ExerciseCategory;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  trackingType: TrackingType;
  level: ExerciseLevel | null;
  description: string | null;
  demo: ExerciseDemo;
}
