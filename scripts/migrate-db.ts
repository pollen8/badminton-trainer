import { getDatabase } from '../app/db/database';
import { readFileSync } from 'fs';
import { join } from 'path';

console.log('📦 Running database migration...');

try {
  const db = getDatabase();
  const migration = readFileSync(join(process.cwd(), 'app', 'db', 'migration.sql'), 'utf-8');
  
  db.exec(migration);
  
  console.log('✅ Migration completed successfully!');
} catch (error) {
  console.error('❌ Migration failed:', error);
  process.exit(1);
}