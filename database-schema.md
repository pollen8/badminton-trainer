# Exercise Tracker Database Schema

```mermaid
erDiagram
    workouts {
        INTEGER id PK
        TEXT name
        TEXT description
        DATE week_start_date
        DATETIME created_at
        DATETIME updated_at
    }
    
    exercises {
        INTEGER id PK
        TEXT name UK "UNIQUE"
        TEXT category
        TEXT instructions
        TEXT form_tips
        TEXT target_muscles
        DATETIME created_at
    }
    
    workout_sessions {
        INTEGER id PK
        INTEGER workout_id FK
        TEXT name
        DATE scheduled_date
        DATETIME completed_at
        TEXT notes
        DATETIME created_at
    }
    
    exercise_sets {
        INTEGER id PK
        INTEGER session_id FK
        INTEGER exercise_id FK
        INTEGER set_order
        INTEGER target_reps
        INTEGER target_duration_seconds
        INTEGER target_rest_seconds
        INTEGER actual_reps
        INTEGER actual_duration_seconds
        BOOLEAN completed
        TEXT notes
        DATETIME created_at
    }
    
    progress_logs {
        INTEGER id PK
        INTEGER exercise_id FK
        DATE date
        TEXT metric_type
        REAL value
        TEXT notes
        DATETIME created_at
    }
    
    %% Relationships
    workouts ||--o{ workout_sessions : "has many"
    workout_sessions ||--o{ exercise_sets : "contains"
    exercises ||--o{ exercise_sets : "used in"
    exercises ||--o{ progress_logs : "tracked in"
```

## Schema Overview

### Core Tables

**workouts** - Weekly workout plans
- Represents a week-long training plan (e.g., "Badminton Training Week 1")
- Contains multiple workout sessions scheduled throughout the week

**exercises** - Exercise library  
- Master catalog of all available exercises
- Includes instructions, form tips, and target muscle groups
- Referenced by both exercise sets and progress tracking

**workout_sessions** - Individual workout instances
- Specific workout sessions within a weekly plan
- Each session can contain multiple exercises
- Tracks completion status and notes

**exercise_sets** - Exercise instances within sessions
- Links specific exercises to workout sessions
- Stores both planned targets (reps, duration) and actual performance
- Maintains order within the session

**progress_logs** - Performance tracking over time
- Records progress metrics for each exercise
- Supports different metric types (reps, duration, weight, difficulty)
- Enables long-term progress analysis

### Key Relationships

- **1:N** - One workout plan has many sessions
- **1:N** - One session contains many exercise sets  
- **1:N** - One exercise appears in many sets and progress logs
- **CASCADE DELETE** - Deleting a workout removes all related sessions and sets