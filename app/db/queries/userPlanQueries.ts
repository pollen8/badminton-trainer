import { getDatabase } from "../database";
import type { UserPlan } from "../types";

// User plans queries
const db = () => getDatabase();
export const userPlanQueries = {
  create: (userPlan: {
    user_id: string;
    plan_id: number;
    start_date: string;
    status?: string;
  }) => {
    const stmt = db().prepare(`
      INSERT INTO user_plans (user_id, plan_id, start_date, status)
      VALUES (?, ?, ?, ?)
    `);
    return stmt.run(
      userPlan.user_id,
      userPlan.plan_id,
      userPlan.start_date,
      userPlan.status || "not_completed"
    );
  },

  getByUserId: (userId: string) => {
    const stmt = db().prepare(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.user_id = ?
      ORDER BY up.start_date DESC
    `);
    return stmt.all(userId) as UserPlan[];
  },

  getById: (id: number) => {
    const stmt = db().prepare(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.id = ?
    `);
    return stmt.get(id);
  },

  update: (id: number, userPlan: { start_date?: string; status?: string }) => {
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

    const stmt = db().prepare(
      `UPDATE user_plans SET ${fields.join(", ")} WHERE id = ?`
    );
    return stmt.run(...values);
  },

  complete: (id: number) => {
    const stmt = db().prepare(`
      UPDATE user_plans 
      SET status = 'completed', updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return stmt.run(id);
  },

  uncomplete: (id: number) => {
    const stmt = db().prepare(`
      UPDATE user_plans 
      SET status = 'not_completed', updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return stmt.run(id);
  },

  delete: (id: number) => {
    const stmt = db().prepare(`DELETE FROM user_plans WHERE id = ?`);
    return stmt.run(id);
  },

  getByUserAndPlan: (userId: string, planId: number) => {
    const stmt = db().prepare(`
      SELECT 
        up.*,
        p.name as plan_name,
        p.description as plan_description
      FROM user_plans up
      JOIN plans p ON up.plan_id = p.id
      WHERE up.user_id = ? AND up.plan_id = ?
      ORDER BY up.start_date DESC
    `);
    return stmt.all(userId, planId);
  },
};
