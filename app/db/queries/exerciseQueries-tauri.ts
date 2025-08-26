import { getTauriDatabase } from "../tauri-database";

export const exerciseQueries = {
  getAll: async () => {
    const db = await getTauriDatabase();
    return await db.select("SELECT * FROM exercises WHERE deleted = FALSE ORDER BY created_at DESC");
  },
  
  getById: async (id: number) => {
    const db = await getTauriDatabase();
    const results = await db.select("SELECT * FROM exercises WHERE id = ? AND deleted = FALSE", [id]);
    return results[0] || null;
  },
  
  create: async (data: {
    name: string;
    category: string;
    instructions?: string;
    form_tips?: string;
    target_muscles?: string;
  }) => {
    const db = await getTauriDatabase();
    const result = await db.execute(
      `INSERT INTO exercises (name, category, instructions, form_tips, target_muscles, deleted, created_at, updated_at) 
       VALUES (?, ?, ?, ?, ?, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [data.name, data.category, data.instructions || null, data.form_tips || null, data.target_muscles || null]
    );
    return result;
  },
  
  update: async (id: number, data: {
    name?: string;
    category?: string;
    instructions?: string;
    form_tips?: string;
    target_muscles?: string;
  }) => {
    const fields = [];
    const values = [];
    
    if (data.name !== undefined) {
      fields.push("name = ?");
      values.push(data.name);
    }
    if (data.category !== undefined) {
      fields.push("category = ?");
      values.push(data.category);
    }
    if (data.instructions !== undefined) {
      fields.push("instructions = ?");
      values.push(data.instructions || null);
    }
    if (data.form_tips !== undefined) {
      fields.push("form_tips = ?");
      values.push(data.form_tips || null);
    }
    if (data.target_muscles !== undefined) {
      fields.push("target_muscles = ?");
      values.push(data.target_muscles || null);
    }
    
    if (fields.length === 0) return;
    
    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);
    
    const db = await getTauriDatabase();
    const result = await db.execute(
      `UPDATE exercises SET ${fields.join(', ')} WHERE id = ? AND deleted = FALSE`,
      values
    );
    return result;
  },
  
  softDelete: async (id: number) => {
    const db = await getTauriDatabase();
    const result = await db.execute(
      "UPDATE exercises SET deleted = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [id]
    );
    return result;
  },
};