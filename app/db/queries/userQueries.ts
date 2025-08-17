import { getDatabase } from "../database";
import type { User } from "../types";

const db = () => getDatabase();
// User queries
export const userQueries = {
  getAll: () => {
    return db()
      .prepare("SELECT * FROM users ORDER BY created_at DESC")
      .all() as User[];
  },

  getById: (id: number) => {
    return db().prepare("SELECT * FROM users WHERE id = ?").get(id) as User;
  },

  getByEmail: (email: string) => {
    return db()
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email) as User;
  },

  getByClerkId: (clerkId: string) => {
    return db()
      .prepare("SELECT * FROM users WHERE clerk_id = ?")
      .get(clerkId) as User;
  },

  create: (user: Omit<User, "id" | "created_at" | "updated_at">) => {
    const stmt = db().prepare(`
      INSERT INTO users (clerk_id, name, email, age, weight_kg, height_cm, exercise_frequency_per_week, badminton_level, current_plan_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      user.clerk_id,
      user.name,
      user.email,
      user.age,
      user.weight_kg,
      user.height_cm,
      user.exercise_frequency_per_week,
      user.badminton_level,
      user.current_plan_id
    );
  },

  update: (
    id: number,
    user: Partial<Omit<User, "id" | "created_at" | "updated_at">>
  ) => {
    const fields = [];
    const values = [];

    if (user.clerk_id !== undefined) {
      fields.push("clerk_id = ?");
      values.push(user.clerk_id);
    }
    if (user.name !== undefined) {
      fields.push("name = ?");
      values.push(user.name);
    }
    if (user.email !== undefined) {
      fields.push("email = ?");
      values.push(user.email);
    }
    if (user.age !== undefined) {
      fields.push("age = ?");
      values.push(user.age);
    }
    if (user.weight_kg !== undefined) {
      fields.push("weight_kg = ?");
      values.push(user.weight_kg);
    }
    if (user.height_cm !== undefined) {
      fields.push("height_cm = ?");
      values.push(user.height_cm);
    }
    if (user.exercise_frequency_per_week !== undefined) {
      fields.push("exercise_frequency_per_week = ?");
      values.push(user.exercise_frequency_per_week);
    }
    if (user.badminton_level !== undefined) {
      fields.push("badminton_level = ?");
      values.push(user.badminton_level);
    }
    if (user.current_plan_id !== undefined) {
      fields.push("current_plan_id = ?");
      values.push(user.current_plan_id);
    }

    if (fields.length === 0) return;

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    const stmt = db().prepare(
      `UPDATE users SET ${fields.join(", ")} WHERE id = ?`
    );
    return stmt.run(...values);
  },

  delete: (id: number) => {
    const stmt = db().prepare("DELETE FROM users WHERE id = ?");
    return stmt.run(id);
  },
};
