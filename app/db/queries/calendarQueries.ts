import { getDatabase } from "../database";

// Calendar queries
const db = () => getDatabase();
export const calendarQueries = {
  getPlansAndSessions: (startDate: string, endDate: string) => {
    const stmt = db().prepare(`
      
      SELECT 
        'session' as type,
        ws.id,
        ws.name,
        NULL as description,
        ws.created_at as date,
        w.name as plan_name,
        NULL as completed_at
      FROM workout_sessions ws
      JOIN plans w ON ws.plan_id = w.id
      WHERE DATE(ws.created_at) >= ? AND DATE(ws.created_at) <= ?
      
      ORDER BY date ASC, type ASC
    `);
    return stmt.all(startDate, endDate);
  },

  getMonthData: (year: number, month: number) => {
    // Get first and last day of the month
    const firstDay = new Date(year, month - 1, 1).toISOString().split("T")[0];
    const lastDay = new Date(year, month, 0).toISOString().split("T")[0];

    return calendarQueries.getPlansAndSessions(firstDay, lastDay);
  },
};
