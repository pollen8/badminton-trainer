-- Exercise Tracker Database Schema

-- Workouts table (weekly plans)
CREATE TABLE IF NOT EXISTS workouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  week_start_date DATE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Exercises table (exercise library)
CREATE TABLE IF NOT EXISTS exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL, -- 'explosive_power', 'core_strength', 'recovery', etc.
  instructions TEXT,
  form_tips TEXT,
  target_muscles TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Workout sessions (individual workout instances)
CREATE TABLE IF NOT EXISTS workout_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workout_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  completed_at DATETIME,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE
);

-- Exercise sets within a workout session
CREATE TABLE IF NOT EXISTS exercise_sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  exercise_id INTEGER NOT NULL,
  set_order INTEGER NOT NULL,
  target_reps INTEGER,
  target_duration_seconds INTEGER,
  target_rest_seconds INTEGER DEFAULT 60,
  actual_reps INTEGER,
  actual_duration_seconds INTEGER,
  completed BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES workout_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

-- Progress tracking
CREATE TABLE IF NOT EXISTS progress_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exercise_id INTEGER NOT NULL,
  date DATE NOT NULL,
  metric_type TEXT NOT NULL, -- 'reps', 'duration', 'weight', 'difficulty'
  value REAL NOT NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_workouts_week_start ON workouts(week_start_date);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON workout_sessions(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_sessions_workout ON workout_sessions(workout_id);
CREATE INDEX IF NOT EXISTS idx_sets_session ON exercise_sets(session_id);
CREATE INDEX IF NOT EXISTS idx_progress_exercise ON progress_logs(exercise_id, date);