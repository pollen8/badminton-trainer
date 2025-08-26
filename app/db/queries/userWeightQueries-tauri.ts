import { getTauriDatabase } from "../tauri-database";
import type { UserWeight } from "../types";

// User weight queries for Tauri (stub - implement as needed)
export const userWeightQueries = {
  getAll: async () => {
    const db = await getTauriDatabase();
    return await db.select(
      "SELECT * FROM user_weights ORDER BY recorded_at DESC"
    );
  },

  getByUserId: async (userId: string): Promise<UserWeight[]> => {
    const db = await getTauriDatabase();
    return await db.select(
      "SELECT * FROM user_weights WHERE user_id = ? ORDER BY recorded_at DESC",
      [userId]
    );
  },

  // Add other methods as needed
};
