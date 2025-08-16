-- Migration: Rename workouts table to plans
-- Date: 2025-08-15

-- Rename the workouts table to plans
ALTER TABLE workouts RENAME TO plans;

-- Update the foreign key reference in workout_sessions table
-- Note: SQLite doesn't support ALTER TABLE to modify foreign keys directly
-- We need to recreate the workout_sessions table with updated foreign key

-- Create a backup of workout_sessions
CREATE TABLE workout_sessions_backup AS SELECT * FROM workout_sessions;

-- Drop the original workout_sessions table
DROP TABLE workout_sessions;

-- Recreate workout_sessions table with updated foreign key reference
CREATE TABLE workout_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  completed_at DATETIME,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE
);

-- Copy data back to the new table (mapping workout_id to plan_id)
INSERT INTO workout_sessions (id, plan_id, name, scheduled_date, completed_at, notes, created_at)
SELECT id, workout_id, name, scheduled_date, completed_at, notes, created_at 
FROM workout_sessions_backup;

-- Drop the backup table
DROP TABLE workout_sessions_backup;

-- Update indexes
DROP INDEX IF EXISTS idx_workouts_week_start;
DROP INDEX IF EXISTS idx_sessions_workout;

CREATE INDEX IF NOT EXISTS idx_plans_week_start ON plans(week_start_date);
CREATE INDEX IF NOT EXISTS idx_sessions_plan ON workout_sessions(plan_id);