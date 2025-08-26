import { getTauriDatabase } from "../tauri-database";
import type { UserPlan } from "../types";

// User plans queries for Tauri
export const userPlanQueries = {
  create: async (userPlan: {
    user_id: string;
    plan_id: number;
    start_date: string;
    status?: string;
  }) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      INSERT INTO user_plans (user_id, plan_id, start_date, status)
      VALUES (?, ?, ?, ?)
    `, [
      userPlan.user_id,
      userPlan.plan_id,
      userPlan.start_date,
      userPlan.status || "not_completed"
    ]);
  },

  getByUserId: async (userId: string): Promise<UserPlan[]> => {
    const db = await getTauriDatabase();
    return await db.select(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.user_id = ?
      ORDER BY up.start_date DESC
    `, [userId]) as UserPlan[];
  },

  getById: async (id: number) => {
    const db = await getTauriDatabase();
    const results = await db.select(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.id = ?
    `, [id]);
    return results[0] || null;
  },

  update: async (id: number, userPlan: { start_date?: string; status?: string }) => {
    const fields = [];
    const values = [];

    if (userPlan.start_date !== undefined) {
      fields.push("start_date = ?");
      values.push(userPlan.start_date);
    }
    if (userPlan.status !== undefined) {
      fields.push("status = ?");
      values.push(userPlan.status);
    }

    if (fields.length === 0) return;

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    const db = await getTauriDatabase();
    return await db.execute(
      `UPDATE user_plans SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  },

  complete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      UPDATE user_plans 
      SET status = 'completed', updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `, [id]);
  },

  uncomplete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute(`
      UPDATE user_plans 
      SET status = 'not_completed', updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `, [id]);
  },

  delete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute(`DELETE FROM user_plans WHERE id = ?`, [id]);
  },

  getByUserAndPlan: async (userId: string, planId: number) => {
    const db = await getTauriDatabase();
    return await db.select(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.user_id = ? AND up.plan_id = ?
      ORDER BY up.start_date DESC
    `, [userId, planId]);
  },
};