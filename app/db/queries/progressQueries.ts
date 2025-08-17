import { getDatabase } from "../database";
import type { ProgressLog } from "../types";

// Progress queries
const db = () => getDatabase();
export const progressQueries = {
  getByExerciseId: (exerciseId: number, limit = 30) => {
    return db()
      .prepare(
        `
      SELECT * FROM progress_logs 
      WHERE exercise_id = ? 
      ORDER BY date DESC, created_at DESC 
      LIMIT ?
    `
      )
      .all(exerciseId, limit) as ProgressLog[];
  },

  create: (progress: Omit<ProgressLog, "id" | "created_at">) => {
    const stmt = db().prepare(`
      INSERT INTO progress_logs (exercise_id, date, metric_type, value)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(
      progress.exercise_id,
      progress.date,
      progress.metric_type,
      progress.value
    );
  },
};
