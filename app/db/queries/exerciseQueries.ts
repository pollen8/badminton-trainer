import { getDatabase } from "../database";
import type { Exercise } from "../types";

// Exercise queries
const db = () => getDatabase();
export const exerciseQueries = {
  getAll: () => {
    return db()
      .prepare("SELECT * FROM exercises WHERE deleted = FALSE ORDER BY name")
      .all() as Exercise[];
  },

  getByCategory: (category: string) => {
    return db()
      .prepare(
        "SELECT * FROM exercises WHERE category = ? AND deleted = FALSE ORDER BY name"
      )
      .all(category) as Exercise[];
  },

  getById: (id: number) => {
    return db().prepare("SELECT * FROM exercises WHERE id = ?").get(id) as
      | Exercise
      | undefined;
  },

  create: (exercise: Omit<Exercise, "id" | "created_at">) => {
    const stmt = db().prepare(`
      INSERT INTO exercises (name, category, instructions, form_tips, target_muscles)
      VALUES (?, ?, ?, ?, ?)
    `);
    return stmt.run(
      exercise.name,
      exercise.category,
      exercise.instructions,
      exercise.form_tips,
      exercise.target_muscles
    );
  },

  update: (
    id: number,
    exercise: Omit<Exercise, "id" | "created_at" | "deleted">
  ) => {
    const stmt = db().prepare(`
      UPDATE exercises 
      SET name = ?, category = ?, instructions = ?, form_tips = ?, target_muscles = ?
      WHERE id = ?
    `);
    return stmt.run(
      exercise.name,
      exercise.category,
      exercise.instructions,
      exercise.form_tips,
      exercise.target_muscles,
      id
    );
  },

  softDelete: (id: number) => {
    const stmt = db().prepare(
      "UPDATE exercises SET deleted = TRUE WHERE id = ?"
    );
    return stmt.run(id);
  },
};
