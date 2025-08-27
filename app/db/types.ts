// Database types

export interface User {
  id: number;
  name: string;
  email: string;
  age?: number;
  weight_kg?: number;
  height_cm?: number;
  exercise_frequency_per_week?: number;
  badminton_level?: 'beginner' | 'intermediate' | 'advanced' | 'professional';
  current_plan_id?: number;
  created_at: string;
  updated_at: string;
}

export interface Plan {
  id: number;
  name: string;
  description?: string;
  published?: boolean;
  deleted?: boolean;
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

export interface Session {
  id: number;
  plan_id: number;
  name: string;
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
  created_at: string;
}

export interface ProgressLog {
  id: number;
  exercise_id: number;
  date: string;
  metric_type: 'reps' | 'duration' | 'weight' | 'difficulty';
  value: number;
  created_at: string;
}

export interface UserPlan {
  id: number;
  user_id: string;
  plan_id: number;
  start_date: string;
  status: 'completed' | 'not_completed';
  created_at: string;
  updated_at: string;
}

export interface UserWeight {
  id: number;
  user_id: number;
  weight_kg: number;
  recorded_at: string;
  notes?: string;
}

export interface UserPlanSession {
  id: number;
  user_plan_id: number;
  session_id: number;
  scheduled_date: string;
  completed: boolean;
  completed_at?: string;
  created_at: string;
}

// Extended types with relationships
export interface ExerciseSetWithExercise extends ExerciseSet {
  exercise: Exercise;
}

export interface SessionWithSets extends Session {
  sets: ExerciseSetWithExercise[];
}

export interface UserPlanWithPlan extends UserPlan {
  plan_name: string;
  plan_description?: string;
}