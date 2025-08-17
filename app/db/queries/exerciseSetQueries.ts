import { getDatabase } from "../database";
import type { ExerciseSet } from "../types";

// Exercise set queries
const db = () => getDatabase();
export const setQueries = {
  getAll: () => {
    const stmt = db().prepare(`
      SELECT es.*, e.name as exercise_name, e.category, ws.name as session_name
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      JOIN workout_sessions ws ON es.session_id = ws.id
      WHERE e.deleted = FALSE
      ORDER BY es.created_at DESC
    `);
    return stmt.all();
  },

  getById: (id: number) => {
    const stmt = db().prepare(`
      SELECT es.*, e.name as exercise_name, e.category, e.instructions, e.form_tips, ws.name as session_name
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      JOIN workout_sessions ws ON es.session_id = ws.id
      WHERE es.id = ?
    `);
    return stmt.get(id);
  },

  getBySessionId: (sessionId: number) => {
    const stmt = db().prepare(`
      SELECT es.*, e.name as exercise_name, e.instructions, e.form_tips
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      WHERE es.session_id = ? AND e.deleted = FALSE
      ORDER BY es.set_order
    `);
    return stmt.all(sessionId);
  },

  create: (set: Omit<ExerciseSet, "id" | "created_at" | "completed">) => {
    const stmt = db().prepare(`
      INSERT INTO exercise_sets (session_id, exercise_id, set_order, target_reps, target_duration_seconds, target_rest_seconds)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      set.session_id,
      set.exercise_id,
      set.set_order,
      set.target_reps,
      set.target_duration_seconds,
      set.target_rest_seconds
    );
  },

  update: (
    id: number,
    set: Partial<Omit<ExerciseSet, "id" | "created_at">>
  ) => {
    const fields = [];
    const values = [];

    if (set.exercise_id !== undefined) {
      fields.push("exercise_id = ?");
      values.push(set.exercise_id);
    }
    if (set.set_order !== undefined) {
      fields.push("set_order = ?");
      values.push(set.set_order);
    }
    if (set.target_reps !== undefined) {
      fields.push("target_reps = ?");
      values.push(set.target_reps);
    }
    if (set.target_duration_seconds !== undefined) {
      fields.push("target_duration_seconds = ?");
      values.push(set.target_duration_seconds);
    }
    if (set.target_rest_seconds !== undefined) {
      fields.push("target_rest_seconds = ?");
      values.push(set.target_rest_seconds);
    }
    if (set.actual_reps !== undefined) {
      fields.push("actual_reps = ?");
      values.push(set.actual_reps);
    }
    if (set.actual_duration_seconds !== undefined) {
      fields.push("actual_duration_seconds = ?");
      values.push(set.actual_duration_seconds);
    }
    if (set.completed !== undefined) {
      fields.push("completed = ?");
      values.push(set.completed);
    }

    values.push(id);

    const query = `UPDATE exercise_sets SET ${fields.join(", ")} WHERE id = ?`;
    console.log("Executing SQL:", query);
    console.log("With values:", values);

    const stmt = db().prepare(query);
    const result = stmt.run(...values);
    console.log("SQL execution result:", result);

    return result;
  },

  complete: (id: number, actualReps?: number, actualDuration?: number) => {
    const stmt = db().prepare(`
      UPDATE exercise_sets 
      SET completed = TRUE, actual_reps = ?, actual_duration_seconds = ?
      WHERE id = ?
    `);
    return stmt.run(actualReps, actualDuration, id);
  },

  softDelete: (id: number) => {
    const stmt = db().prepare("DELETE FROM exercise_sets WHERE id = ?");
    return stmt.run(id);
  },
};
