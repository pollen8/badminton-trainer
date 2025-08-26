import { runMigrations } from "./app/db/migrate";

/**
 * Simple script to run migrations
 * This can be executed from the browser console in the Tauri app
 */
async function runMigrationScript() {
  console.log("=== Exercise Tracker Migration Script ===");
  console.log("Starting database migrations...");
  
  try {
    await runMigrations();
    console.log("✅ All migrations completed successfully!");
    console.log("The database has been populated with 50 badminton exercises.");
  } catch (error) {
    console.error("❌ Migration failed:", error);
  }
}

// Auto-run if this script is executed directly
if (typeof window !== 'undefined') {
  // In browser environment
  (window as any).runMigrations = runMigrationScript;
  console.log("Migration function loaded! Run: runMigrations()");
} else {
  // Node environment - run directly
  runMigrationScript();
}

export { runMigrationScript };