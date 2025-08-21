import { getDatabase } from "../database";
import type { UserWeight } from "../types";

// User weight queries
const db = () => getDatabase();
export const userWeightQueries = {
  getAll: () => {
    return db()
      .prepare("SELECT * FROM user_weight ORDER BY recorded_at DESC")
      .all() as UserWeight[];
  },

  getByUserId: (userId: string, limit = 50) => {
    return db()
      .prepare(
        `
      SELECT * FROM user_weight 
      WHERE user_id = ? 
      ORDER BY recorded_at DESC 
      LIMIT ?
    `
      )
      .all(userId, limit) as UserWeight[];
  },

  getById: (id: number) => {
    return db().prepare("SELECT * FROM user_weight WHERE id = ?").get(id) as
      | UserWeight
      | undefined;
  },

  getLatestByUserId: (userId: string) => {
    return db()
      .prepare(
        `
      SELECT * FROM user_weight 
      WHERE user_id = ? 
      ORDER BY recorded_at DESC 
      LIMIT 1
    `
      )
      .get(userId) as UserWeight | undefined;
  },

  create: (userWeight: Omit<UserWeight, "id">) => {
    const stmt = db().prepare(`
      INSERT INTO user_weight (user_id, weight_kg, recorded_at, notes)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(
      userWeight.user_id,
      userWeight.weight_kg,
      userWeight.recorded_at || new Date().toISOString(),
      userWeight.notes
    );
  },

  update: (id: number, userWeight: Partial<Omit<UserWeight, "id">>) => {
    const fields = [];
    const values = [];

    if (userWeight.weight_kg !== undefined) {
      fields.push("weight_kg = ?");
      values.push(userWeight.weight_kg);
    }
    if (userWeight.recorded_at !== undefined) {
      fields.push("recorded_at = ?");
      values.push(userWeight.recorded_at);
    }
    if (userWeight.notes !== undefined) {
      fields.push("notes = ?");
      values.push(userWeight.notes);
    }

    if (fields.length === 0) return;

    values.push(id);

    const stmt = db().prepare(
      `UPDATE user_weight SET ${fields.join(", ")} WHERE id = ?`
    );
    return stmt.run(...values);
  },

  delete: (id: number) => {
    const stmt = db().prepare("DELETE FROM user_weight WHERE id = ?");
    return stmt.run(id);
  },
};
