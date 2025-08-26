import { getTauriDatabase } from "../tauri-database";
import type { UserPlanSession } from "../types";

// User plan session queries for Tauri
export const userPlanSessionQueries = {
  getAll: async (): Promise<UserPlanSession[]> => {
    const db = await getTauriDatabase();
    return await db.select("SELECT * FROM user_plan_sessions ORDER BY scheduled_date ASC") as UserPlanSession[];
  },

  getByUserPlanId: async (userPlanId: number): Promise<UserPlanSession[]> => {
    const db = await getTauriDatabase();
    return await db.select(
      "SELECT * FROM user_plan_sessions WHERE user_plan_id = ? ORDER BY scheduled_date ASC",
      [userPlanId]
    ) as UserPlanSession[];
  },

  getByUserId: async (userId: string): Promise<UserPlanSession[]> => {
    const db = await getTauriDatabase();
    return await db.select(`
      SELECT ups.*
      FROM user_plan_sessions ups
      JOIN user_plans up ON ups.user_plan_id = up.id
      WHERE up.user_id = ?
      ORDER BY ups.scheduled_date ASC
    `, [userId]) as UserPlanSession[];
  },

  getUpcoming: async (userPlanId: number, limit = 10) => {
    const db = await getTauriDatabase();
    return await db.select(`
      SELECT ups.*, s.name as session_name
      FROM user_plan_sessions ups
      JOIN sessions s ON ups.session_id = s.id
      WHERE ups.user_plan_id = ? 
      AND ups.completed = FALSE
      AND ups.scheduled_date >= DATE('now')
      ORDER BY ups.scheduled_date ASC
      LIMIT ?
    `, [userPlanId, limit]);
  },

  getCompleted: async (userPlanId: number) => {
    const db = await getTauriDatabase();
    return await db.select(`
      SELECT ups.*, s.name as session_name
      FROM user_plan_sessions ups
      JOIN sessions s ON ups.session_id = s.id
      WHERE ups.user_plan_id = ? 
      AND ups.completed = TRUE
      ORDER BY ups.completed_at DESC
    `, [userPlanId]);
  },

  create: async (userPlanSession: Omit<UserPlanSession, "id" | "created_at">) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      INSERT INTO user_plan_sessions (user_plan_id, session_id, scheduled_date, completed, completed_at)
      VALUES (?, ?, ?, ?, ?)
    `, [
      userPlanSession.user_plan_id,
      userPlanSession.session_id,
      userPlanSession.scheduled_date,
      userPlanSession.completed ? 1 : 0,
      userPlanSession.completed_at || null
    ]);
  },

  createMultiple: async (userPlanSessions: Array<Omit<UserPlanSession, "id" | "created_at">>) => {
    const db = await getTauriDatabase();
    
    // Tauri SQL doesn't have built-in transactions, so we'll execute them sequentially
    // For better performance, you might want to implement this as a Tauri command
    const results = [];
    for (const session of userPlanSessions) {
      const result = await db.execute(`
        INSERT INTO user_plan_sessions (user_plan_id, session_id, scheduled_date, completed, completed_at)
        VALUES (?, ?, ?, ?, ?)
      `, [
        session.user_plan_id,
        session.session_id,
        session.scheduled_date,
        session.completed ? 1 : 0,
        session.completed_at || null
      ]);
      results.push(result);
    }
    
    return results;
  },

  markCompleted: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      UPDATE user_plan_sessions 
      SET completed = TRUE, completed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [id]);
  },

  update: async (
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

    const db = await getTauriDatabase();
    return await db.execute(
      `UPDATE user_plan_sessions SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  },

  delete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute("DELETE FROM user_plan_sessions WHERE id = ?", [id]);
  },

  deleteByUserPlanId: async (userPlanId: number) => {
    const db = await getTauriDatabase();
    return await db.execute("DELETE FROM user_plan_sessions WHERE user_plan_id = ?", [userPlanId]);
  },

  getTodaysSession: async (userId: string) => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    const db = await getTauriDatabase();
    const results = await db.select(`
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
    `, [userId, todayStr]);
    
    return results[0] || null;
  },

  getOverdueSessions: async (userId: string, limit = 5) => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    const db = await getTauriDatabase();
    return await db.select(`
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
    `, [userId, todayStr, limit]);
  },

  checkPlanCompletion: async (userId: string, userPlanId: number) => {
    const db = await getTauriDatabase();
    const results = await db.select(`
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
    `, [userId, userPlanId]);
    
    return results[0] || null;
  },
};