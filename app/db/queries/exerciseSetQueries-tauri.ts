import { getTauriDatabase } from "../tauri-database";
import type { ExerciseSet } from "../types";

// Exercise set queries for Tauri
export const setQueries = {
  getAll: async () => {
    const db = await getTauriDatabase();
    return await db.select(`
      SELECT es.*, e.name as exercise_name, e.category, ws.name as session_name
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      JOIN sessions ws ON es.session_id = ws.id
      WHERE e.deleted = FALSE
      ORDER BY es.created_at DESC
    `);
  },

  getById: async (id: number) => {
    const db = await getTauriDatabase();
    const results = await db.select(`
      SELECT es.*, e.name as exercise_name, e.category, e.instructions, e.form_tips, ws.name as session_name
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      JOIN sessions ws ON es.session_id = ws.id
      WHERE es.id = ?
    `, [id]);
    return results[0] || null;
  },

  getBySessionId: async (sessionId: number) => {
    const db = await getTauriDatabase();
    return await db.select(`
      SELECT es.*, e.name as exercise_name, e.instructions, e.form_tips
      FROM exercise_sets es
      JOIN exercises e ON es.exercise_id = e.id
      WHERE es.session_id = ? AND e.deleted = FALSE
      ORDER BY es.set_order
    `, [sessionId]);
  },

  create: async (set: Omit<ExerciseSet, "id" | "created_at" | "completed">) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      INSERT INTO exercise_sets (session_id, exercise_id, set_order, target_reps, target_duration_seconds, target_rest_seconds)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      set.session_id,
      set.exercise_id,
      set.set_order,
      set.target_reps,
      set.target_duration_seconds,
      set.target_rest_seconds
    ]);
  },

  update: async (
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

    const db = await getTauriDatabase();
    const result = await db.execute(query, values);
    console.log("SQL execution result:", result);

    return result;
  },

  complete: async (id: number, actualReps?: number, actualDuration?: number) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      UPDATE exercise_sets 
      SET completed = TRUE, actual_reps = ?, actual_duration_seconds = ?
      WHERE id = ?
    `, [actualReps, actualDuration, id]);
  },

  softDelete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute("DELETE FROM exercise_sets WHERE id = ?", [id]);
  },
};