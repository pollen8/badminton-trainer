import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    // Create database in app/db directory
    db = new Database(join(process.cwd(), 'app', 'db', 'exercise-tracker.db'));
    
    // Enable WAL mode for better performance with concurrent reads
    db.pragma('journal_mode = WAL');
    
    initializeSchema();
  }
  
  return db;
}

function initializeSchema() {
  if (!db) return;
  
  try {
    const schema = readFileSync(join(process.cwd(), 'app', 'db', 'schema.sql'), 'utf-8');
    db.exec(schema);
    console.log('Database schema initialized');
  } catch (error) {
    console.error('Failed to initialize database schema:', error);
    throw error;
  }
}

export function closeDatabase() {
  if (db) {
    db.close();
    db = null;
  }
}