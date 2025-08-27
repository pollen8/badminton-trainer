import Database from "@tauri-apps/plugin-sql";

let db: Database | null = null;

export async function getTauriDatabase(): Promise<Database> {
  if (!db) {
    // Load SQLite database in Tauri app data directory
    db = await Database.load("sqlite:exercise-tracker.db");

    await initializeSchema();
  }
  console.log("db ok", db);
  return db;
}

async function initializeSchema() {
  if (!db) return;

  try {
    // Read schema from the bundled app resources
    // In Tauri, we need to include the schema in the app or recreate it
    const schemaSQL = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        age INTEGER,
        weight_kg REAL,
        height_cm REAL,
        exercise_frequency_per_week INTEGER,
        badminton_level TEXT,
        current_plan_id INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (current_plan_id) REFERENCES plans(id)
      );

      CREATE TABLE IF NOT EXISTS plans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        published BOOLEAN DEFAULT FALSE,
        duration_weeks INTEGER NOT NULL DEFAULT 4,
        deleted BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        plan_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (plan_id) REFERENCES plans(id)
      );

      CREATE TABLE IF NOT EXISTS exercises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        category TEXT,
        instructions TEXT,
        form_tips TEXT,
        target_muscles TEXT,
        deleted BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS user_plans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        plan_id INTEGER NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE,
        active BOOLEAN DEFAULT TRUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (plan_id) REFERENCES plans(id)
      );

      CREATE TABLE IF NOT EXISTS user_plan_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_plan_id INTEGER NOT NULL,
        session_id INTEGER NOT NULL,
        scheduled_date DATE NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        completed_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_plan_id) REFERENCES user_plans(id),
        FOREIGN KEY (session_id) REFERENCES sessions(id)
      );

      CREATE TABLE IF NOT EXISTS exercise_sets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER NOT NULL,
        exercise_id INTEGER NOT NULL,
        set_order INTEGER DEFAULT 0,
        target_reps INTEGER,
        target_duration_seconds INTEGER,
        target_rest_seconds INTEGER DEFAULT 60,
        actual_reps INTEGER,
        actual_duration_seconds INTEGER,
        completed BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES sessions(id),
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
      );

      CREATE TABLE IF NOT EXISTS user_exercise_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_plan_session_id INTEGER NOT NULL,
        exercise_id INTEGER NOT NULL,
        set_number INTEGER NOT NULL,
        reps INTEGER,
        weight_kg REAL,
        duration_seconds INTEGER,
        completed BOOLEAN DEFAULT FALSE,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_plan_session_id) REFERENCES user_plan_sessions(id),
        FOREIGN KEY (exercise_id) REFERENCES exercises(id)
      );

      CREATE TABLE IF NOT EXISTS user_weights (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        weight_kg REAL NOT NULL,
        recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        notes TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
    `;

    await db.execute(schemaSQL);
    
    // Add missing columns if they don't exist (for database migration compatibility)
    try {
      await db.execute("ALTER TABLE plans ADD COLUMN deleted BOOLEAN DEFAULT FALSE");
      console.log("Added deleted column to plans table");
    } catch (error) {
      // Column already exists, ignore
    }
    
    // Create a default user if none exists
    const existingUsers = await db.select("SELECT COUNT(*) as count FROM users");
    if (existingUsers && existingUsers[0] && (existingUsers[0] as any).count === 0) {
      await db.execute(
        "INSERT INTO users (id, name, email) VALUES (1, 'Default User', 'user@example.com')"
      );
      console.log("Created default user");
    }
    
    console.log("Database schema initialized");
  } catch (error) {
    console.error("Failed to initialize database schema:", error);
    throw error;
  }
}

export async function closeTauriDatabase() {
  if (db) {
    await db.close();
    db = null;
  }
}
