import { getTauriDatabase } from "../tauri-database";
import type { Session } from "../types";

// Session queries for Tauri
export const sessionQueries = {
  getAll: async () => {
    const db = await getTauriDatabase();
    return await db.select(`
      SELECT ws.*, w.name as plan_name
      FROM sessions ws
      JOIN plans w ON ws.plan_id = w.id
      ORDER BY ws.created_at DESC
    `);
  },

  getByPlanId: async (planId: number): Promise<Session[]> => {
    const db = await getTauriDatabase();
    return await db.select(
      "SELECT * FROM sessions WHERE plan_id = ? ORDER BY created_at",
      [planId]
    ) as Session[];
  },

  getById: async (id: number) => {
    const db = await getTauriDatabase();
    const results = await db.select(`
      SELECT ws.*, w.name as plan_name
      FROM sessions ws
      JOIN plans w ON ws.plan_id = w.id
      WHERE ws.id = ?
    `, [id]);
    return results[0] || null;
  },

  getWithExerciseCount: async () => {
    const db = await getTauriDatabase();
    const sessions = await db.select(`
      SELECT ws.*, w.name as plan_name, w.published as plan_published, COUNT(es.id) as exercise_count
      FROM sessions ws
      JOIN plans w ON ws.plan_id = w.id
      LEFT JOIN exercise_sets es ON ws.id = es.session_id
      GROUP BY ws.id
      ORDER BY ws.created_at DESC
    `) as any[];
    return sessions.map((session) => ({
      ...session,
      plan_published: Boolean(session.plan_published),
    }));
  },

  create: async (session: Omit<Session, "id" | "created_at">) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      INSERT INTO sessions (plan_id, name)
      VALUES (?, ?)
    `, [session.plan_id, session.name]);
  },

  update: async (
    id: number,
    session: Partial<Omit<Session, "id" | "created_at">>
  ) => {
    const fields = [];
    const values = [];

    if (session.plan_id !== undefined) {
      fields.push("plan_id = ?");
      values.push(session.plan_id);
    }
    if (session.name !== undefined) {
      fields.push("name = ?");
      values.push(session.name);
    }

    values.push(id);

    const db = await getTauriDatabase();
    return await db.execute(
      `UPDATE sessions SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  },

  softDelete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute("DELETE FROM sessions WHERE id = ?", [id]);
  },
};