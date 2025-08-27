import { getTauriDatabase } from "../tauri-database";
import type { Plan } from "../types";

// Plan queries for Tauri
export const planQueries = {
  getAll: async (): Promise<Plan[]> => {
    console.log("get all plan queries");
    const db = await getTauriDatabase();
    console.log("got t db", db);
    const plans = (await db.select(
      "SELECT * FROM plans WHERE deleted = 0 OR deleted IS NULL ORDER BY created_at DESC"
    )) as any[];
    console.log("plans", plans);
    return plans.map((plan) => ({
      ...plan,
      published: Boolean(plan.published),
      deleted: Boolean(plan.deleted),
    })) as Plan[];
  },

  getPublished: async (): Promise<Plan[]> => {
    const db = await getTauriDatabase();
    const plans = (await db.select(
      "SELECT * FROM plans WHERE published = 1 AND (deleted = 0 OR deleted IS NULL) ORDER BY created_at DESC"
    )) as any[];
    return plans.map((plan) => ({
      ...plan,
      published: Boolean(plan.published),
      deleted: Boolean(plan.deleted),
    })) as Plan[];
  },

  getById: async (id: number): Promise<Plan | undefined> => {
    const db = await getTauriDatabase();
    const results = (await db.select("SELECT * FROM plans WHERE id = ? AND (deleted = 0 OR deleted IS NULL)", [
      id,
    ])) as any[];
    const plan = results[0];
    return plan
      ? ({ ...plan, published: Boolean(plan.published), deleted: Boolean(plan.deleted) } as Plan)
      : undefined;
  },

  getWithSessionCount: async () => {
    const db = await getTauriDatabase();
    const plans = (await db.select(`
      SELECT w.*, COUNT(ws.id) as session_count
      FROM plans w
      LEFT JOIN sessions ws ON w.id = ws.plan_id
      WHERE w.deleted = 0 OR w.deleted IS NULL
      GROUP BY w.id
      ORDER BY w.created_at DESC
    `)) as any[];
    console.log("with session count", plans);
    return plans.map((plan) => ({
      ...plan,
      published: Boolean(plan.published),
      deleted: Boolean(plan.deleted),
    }));
  },

  create: async (plan: Omit<Plan, "id" | "created_at" | "updated_at">) => {
    const db = await getTauriDatabase();
    return await db.execute(
      `
      INSERT INTO plans (name, description, published, deleted)
      VALUES (?, ?, ?, ?)
    `,
      [plan.name, plan.description, (plan.published ?? false) ? 1 : 0, (plan.deleted ?? false) ? 1 : 0]
    );
  },

  update: async (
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

    const db = await getTauriDatabase();
    return await db.execute(
      `UPDATE plans SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  },

  togglePublished: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute(
      `UPDATE plans SET published = NOT published, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [id]
    );
  },

  softDelete: async (id: number) => {
    const db = await getTauriDatabase();
    return await db.execute(
      "UPDATE plans SET deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?", 
      [id]
    );
  },
};
