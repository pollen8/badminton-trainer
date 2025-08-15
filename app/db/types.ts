// Database types

export interface Workout {
  id: number;
  name: string;
  description?: string;
  week_start_date: string;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: number;
  name: string;
  category: string;
  instructions?: string;
  form_tips?: string;
  target_muscles?: string;
  deleted: boolean;
  created_at: string;
}

export interface WorkoutSession {
  id: number;
  workout_id: number;
  name: string;
  scheduled_date: string;
  completed_at?: string;
  notes?: string;
  created_at: string;
}

export interface ExerciseSet {
  id: number;
  session_id: number;
  exercise_id: number;
  set_order: number;
  target_reps?: number;
  target_duration_seconds?: number;
  target_rest_seconds: number;
  actual_reps?: number;
  actual_duration_seconds?: number;
  completed: boolean;
  notes?: string;
  created_at: string;
}

export interface ProgressLog {
  id: number;
  exercise_id: number;
  date: string;
  metric_type: 'reps' | 'duration' | 'weight' | 'difficulty';
  value: number;
  notes?: string;
  created_at: string;
}

// Extended types with relationships
export interface ExerciseSetWithExercise extends ExerciseSet {
  exercise: Exercise;
}

export interface WorkoutSessionWithSets extends WorkoutSession {
  sets: ExerciseSetWithExercise[];
}