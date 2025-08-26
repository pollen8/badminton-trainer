import { getTauriDatabase } from "./tauri-database";
import { migrateBadmintonExercises } from "./migrations/001-populate-badminton-exercises";

/**
 * Migration runner - executes all pending migrations
 */
export async function runMigrations() {
  console.log("Starting database migrations...");
  
  try {
    const db = await getTauriDatabase();
    
    // Create migrations table to track what has been run
    await db.execute(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Check which migrations have been run
    const executedMigrations = await db.select(
      "SELECT name FROM migrations ORDER BY executed_at"
    );
    const executedNames = executedMigrations.map(m => m.name);
    
    // List of all available migrations
    const availableMigrations = [
      {
        name: "001-populate-badminton-exercises",
        execute: migrateBadmintonExercises
      }
    ];
    
    // Run pending migrations
    for (const migration of availableMigrations) {
      if (!executedNames.includes(migration.name)) {
        console.log(`Running migration: ${migration.name}`);
        
        try {
          await migration.execute();
          
          // Mark as executed
          await db.execute(
            "INSERT INTO migrations (name) VALUES (?)",
            [migration.name]
          );
          
          console.log(`Migration ${migration.name} completed successfully`);
        } catch (error) {
          console.error(`Migration ${migration.name} failed:`, error);
          throw error;
        }
      } else {
        console.log(`Migration ${migration.name} already executed, skipping`);
      }
    }
    
    console.log("All migrations completed successfully!");
    
  } catch (error) {
    console.error("Migration runner failed:", error);
    throw error;
  }
}

/**
 * Reset all migrations (useful for development)
 * WARNING: This will clear the migrations table
 */
export async function resetMigrations() {
  console.log("Resetting migrations table...");
  
  try {
    const db = await getTauriDatabase();
    await db.execute("DELETE FROM migrations");
    console.log("Migrations table reset successfully");
  } catch (error) {
    console.error("Failed to reset migrations:", error);
    throw error;
  }
}

/**
 * Get migration status
 */
export async function getMigrationStatus() {
  try {
    const db = await getTauriDatabase();
    
    // Ensure migrations table exists
    await db.execute(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    const executed = await db.select(
      "SELECT name, executed_at FROM migrations ORDER BY executed_at"
    );
    
    return {
      executed: executed,
      total: 1, // Update this as you add more migrations
      pending: executed.length < 1
    };
  } catch (error) {
    console.error("Failed to get migration status:", error);
    throw error;
  }
}