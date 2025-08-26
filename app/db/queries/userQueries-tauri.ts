import { getTauriDatabase } from "../tauri-database";
import type { User } from "../types";

// User queries for Tauri
export const userQueries = {
  getAll: async (): Promise<User[]> => {
    const db = await getTauriDatabase();
    return await db.select("SELECT * FROM users ORDER BY created_at DESC") as User[];
  },

  getById: async (id: number): Promise<User | null> => {
    const db = await getTauriDatabase();
    const results = await db.select("SELECT * FROM users WHERE id = ?", [id]) as User[];
    return results[0] || null;
  },

  getByEmail: async (email: string): Promise<User | null> => {
    const db = await getTauriDatabase();
    const results = await db.select("SELECT * FROM users WHERE email = ?", [email]) as User[];
    return results[0] || null;
  },

  getByClerkId: async (clerkId: string): Promise<User | null> => {
    const db = await getTauriDatabase();
    const results = await db.select("SELECT * FROM users WHERE clerk_id = ?", [clerkId]) as User[];
    return results[0] || null;
  },

  create: async (user: Omit<User, "id" | "created_at" | "updated_at">) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      INSERT INTO users (clerk_id, name, email, age, weight_kg, height_cm, exercise_frequency_per_week, badminton_level, current_plan_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      user.clerk_id,
      user.name,
      user.email,
      user.age || null,
      user.weight_kg || null,
      user.height_cm || null,
      user.exercise_frequency_per_week || null,
      user.badminton_level || null,
      user.current_plan_id || null
    ]);
  },

  update: async (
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

    const db = await getTauriDatabase();
    return await db.execute(
      `UPDATE users SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  },

  delete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute("DELETE FROM users WHERE id = ?", [id]);
  },
};