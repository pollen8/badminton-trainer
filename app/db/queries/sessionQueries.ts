import { getDatabase } from "../database";
import type { Session } from "../types";

// Session queries
const db = () => getDatabase();
export const sessionQueries = {
  getAll: () => {
    const stmt = db().prepare(`
      SELECT ws.*, w.name as plan_name
      FROM sessions ws
      JOIN plans w ON ws.plan_id = w.id
      ORDER BY ws.created_at DESC
    `);
    return stmt.all();
  },

  getByPlanId: (planId: number) => {
    return db()
      .prepare(
        "SELECT * FROM sessions WHERE plan_id = ? ORDER BY created_at"
      )
      .all(planId) as Session[];
  },

  getById: (id: number) => {
    const stmt = db().prepare(`
      SELECT ws.*, w.name as plan_name
      FROM sessions ws
      JOIN plans w ON ws.plan_id = w.id
      WHERE ws.id = ?
    `);
    return stmt.get(id);
  },

  getWithExerciseCount: () => {
    const stmt = db().prepare(`
      SELECT ws.*, w.name as plan_name, w.published as plan_published, COUNT(es.id) as exercise_count
      FROM sessions ws
      JOIN plans w ON ws.plan_id = w.id
      LEFT JOIN exercise_sets es ON ws.id = es.session_id
      GROUP BY ws.id
      ORDER BY ws.created_at DESC
    `);
    const sessions = stmt.all() as any[];
    return sessions.map((session) => ({
      ...session,
      plan_published: Boolean(session.plan_published),
    }));
  },

  create: (session: Omit<Session, "id" | "created_at">) => {
    const stmt = db().prepare(`
      INSERT INTO sessions (plan_id, name)
      VALUES (?, ?)
    `);
    return stmt.run(session.plan_id, session.name);
  },

  update: (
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

    const stmt = db().prepare(
      `UPDATE sessions SET ${fields.join(", ")} WHERE id = ?`
    );
    return stmt.run(...values);
  },

  softDelete: (id: number) => {
    // Delete all related exercise sets first (CASCADE DELETE should handle this)
    const stmt = db().prepare("DELETE FROM sessions WHERE id = ?");
    return stmt.run(id);
  },
};
