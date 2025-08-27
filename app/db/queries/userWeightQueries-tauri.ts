import { getTauriDatabase } from "../tauri-database";
import type { UserWeight } from "../types";

// User weight queries for Tauri (stub - implement as needed)
export const userWeightQueries = {
  getAll: async () => {
    const db = await getTauriDatabase();
    return await db.select(
      "SELECT * FROM user_weights ORDER BY recorded_at DESC"
    );
  },

  getByUserId: async (userId: string | number): Promise<UserWeight[]> => {
    const db = await getTauriDatabase();
    return await db.select(
      "SELECT * FROM user_weights WHERE user_id = ? ORDER BY recorded_at DESC",
      [userId]
    );
  },

  create: async (weightEntry: Omit<UserWeight, "id">) => {
    const db = await getTauriDatabase();
    return await db.execute(
      "INSERT INTO user_weights (user_id, weight_kg, recorded_at, notes) VALUES (?, ?, ?, ?)",
      [weightEntry.user_id, weightEntry.weight_kg, weightEntry.recorded_at, weightEntry.notes || null]
    );
  },

  update: async (id: number, weightEntry: Partial<Omit<UserWeight, "id">>) => {
    const db = await getTauriDatabase();
    const fields = [];
    const values = [];

    if (weightEntry.weight_kg !== undefined) {
      fields.push("weight_kg = ?");
      values.push(weightEntry.weight_kg);
    }
    if (weightEntry.recorded_at !== undefined) {
      fields.push("recorded_at = ?");
      values.push(weightEntry.recorded_at);
    }
    if (weightEntry.notes !== undefined) {
      fields.push("notes = ?");
      values.push(weightEntry.notes);
    }

    if (fields.length === 0) return;

    values.push(id);

    return await db.execute(
      `UPDATE user_weights SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  },

  delete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute("DELETE FROM user_weights WHERE id = ?", [id]);
  },

  // Add other methods as needed
};
