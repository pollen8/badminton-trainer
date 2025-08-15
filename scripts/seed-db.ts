import { seedDatabase } from '../app/db/seed';

console.log('🌱 Seeding database...');

try {
  seedDatabase();
  console.log('✅ Database seeded successfully!');
} catch (error) {
  console.error('❌ Failed to seed database:', error);
  process.exit(1);
}