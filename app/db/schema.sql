-- Exercise Tracker Database Schema

-- Users table (user health information)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clerk_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  age INTEGER,
  weight_kg REAL,
  height_cm REAL,
  exercise_frequency_per_week INTEGER,
  badminton_level TEXT CHECK (badminton_level IN ('beginner', 'intermediate', 'advanced', 'professional')),
  current_plan_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (current_plan_id) REFERENCES plans(id) ON DELETE SET NULL
);

-- Plans table (workout plans)
CREATE TABLE IF NOT EXISTS plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  published BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User plans table (user-selected plans with tracking)
CREATE TABLE IF NOT EXISTS user_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  plan_id INTEGER NOT NULL,
  start_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_completed', -- 'completed' or 'not_completed'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE,
  UNIQUE(user_id, plan_id, start_date)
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

-- Sessions (individual workout instances)
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE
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
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

-- Progress tracking
CREATE TABLE IF NOT EXISTS progress_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exercise_id INTEGER NOT NULL,
  date DATE NOT NULL,
  metric_type TEXT NOT NULL, -- 'reps', 'duration', 'weight', 'difficulty'
  value REAL NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
);

-- User weight tracking table
CREATE TABLE IF NOT EXISTS user_weight (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  weight_kg REAL NOT NULL,
  recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- User plan sessions (scheduled sessions for a user's selected plan)
CREATE TABLE IF NOT EXISTS user_plan_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_plan_id INTEGER NOT NULL,
  session_id INTEGER NOT NULL,
  scheduled_date DATE NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_plan_id) REFERENCES user_plans(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  UNIQUE(user_plan_id, session_id, scheduled_date)
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_clerk_id ON users(clerk_id);
CREATE INDEX IF NOT EXISTS idx_user_plans_user ON user_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_user_plans_plan ON user_plans(plan_id);
CREATE INDEX IF NOT EXISTS idx_user_plans_status ON user_plans(status);
CREATE INDEX IF NOT EXISTS idx_sessions_plan ON sessions(plan_id);
CREATE INDEX IF NOT EXISTS idx_sets_session ON exercise_sets(session_id);
CREATE INDEX IF NOT EXISTS idx_progress_exercise ON progress_logs(exercise_id, date);
CREATE INDEX IF NOT EXISTS idx_user_weight_user ON user_weight(user_id, recorded_at);
CREATE INDEX IF NOT EXISTS idx_user_plan_sessions_user_plan ON user_plan_sessions(user_plan_id);
CREATE INDEX IF NOT EXISTS idx_user_plan_sessions_date ON user_plan_sessions(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_user_plan_sessions_completed ON user_plan_sessions(completed);