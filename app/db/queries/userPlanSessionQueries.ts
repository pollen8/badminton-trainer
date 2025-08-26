import { getDatabase } from "../database";
import type { UserPlanSession } from "../types";

// User plan session queries
const db = () => getDatabase();
export const userPlanSessionQueries = {
  getAll: () => {
    return db()
      .prepare("SELECT * FROM user_plan_sessions ORDER BY scheduled_date ASC")
      .all() as UserPlanSession[];
  },

  getByUserPlanId: (userPlanId: number) => {
    return db()
      .prepare(
        "SELECT * FROM user_plan_sessions WHERE user_plan_id = ? ORDER BY scheduled_date ASC"
      )
      .all(userPlanId) as UserPlanSession[];
  },

  getByUserId: (userId: string) => {
    return db()
      .prepare(`
        SELECT ups.*
        FROM user_plan_sessions ups
        JOIN user_plans up ON ups.user_plan_id = up.id
        WHERE up.user_id = ?
        ORDER BY ups.scheduled_date ASC
      `)
      .all(userId) as UserPlanSession[];
  },

  getUpcoming: (userPlanId: number, limit = 10) => {
    return db()
      .prepare(
        `
        SELECT ups.*, s.name as session_name
        FROM user_plan_sessions ups
        JOIN sessions s ON ups.session_id = s.id
        WHERE ups.user_plan_id = ? 
        AND ups.completed = FALSE
        AND ups.scheduled_date >= DATE('now')
        ORDER BY ups.scheduled_date ASC
        LIMIT ?
        `
      )
      .all(userPlanId, limit);
  },

  getCompleted: (userPlanId: number) => {
    return db()
      .prepare(
        `
        SELECT ups.*, s.name as session_name
        FROM user_plan_sessions ups
        JOIN sessions s ON ups.session_id = s.id
        WHERE ups.user_plan_id = ? 
        AND ups.completed = TRUE
        ORDER BY ups.completed_at DESC
        `
      )
      .all(userPlanId);
  },

  create: (userPlanSession: Omit<UserPlanSession, "id" | "created_at">) => {
    const stmt = db().prepare(`
      INSERT INTO user_plan_sessions (user_plan_id, session_id, scheduled_date, completed, completed_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    return stmt.run(
      userPlanSession.user_plan_id,
      userPlanSession.session_id,
      userPlanSession.scheduled_date,
      userPlanSession.completed ? 1 : 0,
      userPlanSession.completed_at || null
    );
  },

  createMultiple: (userPlanSessions: Array<Omit<UserPlanSession, "id" | "created_at">>) => {
    const stmt = db().prepare(`
      INSERT INTO user_plan_sessions (user_plan_id, session_id, scheduled_date, completed, completed_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    const transaction = db().transaction(() => {
      for (const session of userPlanSessions) {
        stmt.run(
          session.user_plan_id,
          session.session_id,
          session.scheduled_date,
          session.completed ? 1 : 0,
          session.completed_at || null
        );
      }
    });

    return transaction();
  },

  markCompleted: (id: number) => {
    const stmt = db().prepare(`
      UPDATE user_plan_sessions 
      SET completed = TRUE, completed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    return stmt.run(id);
  },

  update: (
    id: number,
    updates: Partial<Omit<UserPlanSession, "id" | "created_at">>
  ) => {
    const fields = [];
    const values = [];

    if (updates.scheduled_date !== undefined) {
      fields.push("scheduled_date = ?");
      values.push(updates.scheduled_date);
    }
    if (updates.completed !== undefined) {
      fields.push("completed = ?");
      values.push(updates.completed);
    }
    if (updates.completed_at !== undefined) {
      fields.push("completed_at = ?");
      values.push(updates.completed_at);
    }

    if (fields.length === 0) return;

    values.push(id);

    const stmt = db().prepare(
      `UPDATE user_plan_sessions SET ${fields.join(", ")} WHERE id = ?`
    );
    return stmt.run(...values);
  },

  delete: (id: number) => {
    const stmt = db().prepare("DELETE FROM user_plan_sessions WHERE id = ?");
    return stmt.run(id);
  },

  deleteByUserPlanId: (userPlanId: number) => {
    const stmt = db().prepare("DELETE FROM user_plan_sessions WHERE user_plan_id = ?");
    return stmt.run(userPlanId);
  },

  getTodaysSession: (userId: string) => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    return db()
      .prepare(`
        SELECT 
          ups.*,
          s.name as session_name,
          p.name as plan_name
        FROM user_plan_sessions ups
        JOIN user_plans up ON ups.user_plan_id = up.id
        JOIN sessions s ON ups.session_id = s.id
        JOIN plans p ON up.plan_id = p.id
        WHERE up.user_id = ? 
        AND ups.scheduled_date = ?
        AND ups.completed = 0
        LIMIT 1
      `)
      .get(userId, todayStr);
  },

  getOverdueSessions: (userId: string, limit = 5) => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    return db()
      .prepare(`
        SELECT 
          ups.*,
          s.name as session_name,
          p.name as plan_name,
          (julianday('now') - julianday(ups.scheduled_date)) as days_overdue
        FROM user_plan_sessions ups
        JOIN user_plans up ON ups.user_plan_id = up.id
        JOIN sessions s ON ups.session_id = s.id
        JOIN plans p ON up.plan_id = p.id
        WHERE up.user_id = ? 
        AND ups.scheduled_date < ?
        AND ups.completed = 0
        ORDER BY ups.scheduled_date ASC
        LIMIT ?
      `)
      .all(userId, todayStr, limit);
  },

  checkPlanCompletion: (userId: string, userPlanId: number) => {
    return db()
      .prepare(`
        SELECT 
          COUNT(*) as total_sessions,
          COUNT(CASE WHEN completed = 1 THEN 1 END) as completed_sessions,
          up.plan_id,
          p.name as plan_name
        FROM user_plan_sessions ups
        JOIN user_plans up ON ups.user_plan_id = up.id
        JOIN plans p ON up.plan_id = p.id
        WHERE up.user_id = ? AND ups.user_plan_id = ?
        GROUP BY ups.user_plan_id
      `)
      .get(userId, userPlanId);
  },
};