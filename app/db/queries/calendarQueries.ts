import { getDatabase } from "../database";

// Calendar queries
const db = () => getDatabase();
export const calendarQueries = {
  getUserPlanSessions: (userId: string, startDate: string, endDate: string) => {
    const stmt = db().prepare(`
      SELECT 
        'session' as type,
        ups.id,
        s.name,
        NULL as description,
        ups.scheduled_date as date,
        p.name as plan_name,
        ups.completed_at,
        ups.completed,
        ups.session_id,
        ups.user_plan_id
      FROM user_plan_sessions ups
      JOIN sessions s ON ups.session_id = s.id
      JOIN user_plans up ON ups.user_plan_id = up.id
      JOIN plans p ON up.plan_id = p.id
      WHERE up.user_id = ? 
      AND ups.scheduled_date >= ? 
      AND ups.scheduled_date <= ?
      ORDER BY ups.scheduled_date ASC
    `);
    return stmt.all(userId, startDate, endDate);
  },

  getMonthData: (userId: string, year: number, month: number) => {
    // Get first and last day of the month
    const firstDay = new Date(year, month - 1, 1).toISOString().split("T")[0];
    const lastDay = new Date(year, month, 0).toISOString().split("T")[0];

    return calendarQueries.getUserPlanSessions(userId, firstDay, lastDay);
  },
};
