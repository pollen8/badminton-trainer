import { getDatabase } from "../database";
import type { Plan } from "../types";

// Plan queries
const db = () => getDatabase();
export const planQueries = {
  getAll: () => {
    const plans = db()
      .prepare("SELECT * FROM plans ORDER BY created_at DESC")
      .all() as any[];
    return plans.map((plan) => ({
      ...plan,
      published: Boolean(plan.published),
    })) as Plan[];
  },

  getById: (id: number) => {
    const plan = db()
      .prepare("SELECT * FROM plans WHERE id = ?")
      .get(id) as any;
    return plan
      ? ({ ...plan, published: Boolean(plan.published) } as Plan)
      : undefined;
  },

  getWithSessionCount: () => {
    const stmt = db().prepare(`
      SELECT w.*, COUNT(ws.id) as session_count
      FROM plans w
      LEFT JOIN sessions ws ON w.id = ws.plan_id
      GROUP BY w.id
      ORDER BY w.created_at DESC
    `);
    const plans = stmt.all() as any[];
    return plans.map((plan) => ({
      ...plan,
      published: Boolean(plan.published),
    }));
  },

  create: (plan: Omit<Plan, "id" | "created_at" | "updated_at">) => {
    const stmt = db().prepare(`
      INSERT INTO plans (name, description, published)
      VALUES (?, ?, ?)
    `);
    return stmt.run(
      plan.name,
      plan.description,
      (plan.published ?? false) ? 1 : 0
    );
  },

  update: (
    id: number,
    plan: Partial<Omit<Plan, "id" | "created_at" | "updated_at">>
  ) => {
    const fields = [];
    const values = [];

    if (plan.name !== undefined) {
      fields.push("name = ?");
      values.push(plan.name);
    }
    if (plan.description !== undefined) {
      fields.push("description = ?");
      values.push(plan.description);
    }
    if (plan.published !== undefined) {
      fields.push("published = ?");
      values.push(plan.published ? 1 : 0);
    }

    if (fields.length === 0) return;

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);

    const stmt = db().prepare(
      `UPDATE plans SET ${fields.join(", ")} WHERE id = ?`
    );
    return stmt.run(...values);
  },

  togglePublished: (id: number) => {
    const stmt = db().prepare(
      `UPDATE plans SET published = NOT published, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    );
    return stmt.run(id);
  },

  softDelete: (id: number) => {
    // Delete all related sessions and sets first (CASCADE DELETE should handle this)
    const stmt = db().prepare("DELETE FROM plans WHERE id = ?");
    return stmt.run(id);
  },
};
