/**
 * Generate scheduled dates for sessions starting from today
 * @param sessionCount Number of sessions to schedule
 * @param sessionsPerWeek Number of sessions per week (default: 3)
 * @param startDate Starting date (default: today)
 * @returns Array of date strings in YYYY-MM-DD format
 */
export function generateScheduledDates(
  sessionCount: number,
  sessionsPerWeek = 3,
  startDate?: Date
): string[] {
  const dates: string[] = [];
  const currentDate = startDate ? new Date(startDate) : new Date();
  
  // Reset to start of day in local timezone to avoid timezone issues
  currentDate.setHours(0, 0, 0, 0);
  
  // Days between sessions (e.g., 3 sessions per week = every 2-3 days)
  const daysBetweenSessions = Math.floor(7 / sessionsPerWeek);
  const extraDaysPattern = 7 % sessionsPerWeek; // Handle remainder
  
  let sessionIndex = 0;
  let weeklySessionCount = 0;
  
  while (dates.length < sessionCount) {
    // Add current date (use local date, not UTC to avoid timezone issues)
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const day = String(currentDate.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
    
    weeklySessionCount++;
    sessionIndex++;
    
    if (sessionIndex >= sessionCount) break;
    
    // Calculate days to next session
    let daysToAdd = daysBetweenSessions;
    
    // Add extra day occasionally to distribute sessions evenly
    // For 3 sessions per week: Mon, Wed, Fri pattern
    if (sessionsPerWeek === 3) {
      // Every 2 days pattern
      daysToAdd = 2;
      
      // After Friday (session 3), skip to Monday (3 days)
      if (weeklySessionCount === 3) {
        daysToAdd = 3;
        weeklySessionCount = 0;
      }
    } else if (sessionsPerWeek === 2) {
      // Every 3-4 days pattern (e.g., Mon, Thu)
      daysToAdd = weeklySessionCount % 2 === 1 ? 3 : 4;
      if (weeklySessionCount === 2) {
        weeklySessionCount = 0;
      }
    } else if (sessionsPerWeek === 1) {
      // Once per week
      daysToAdd = 7;
    } else {
      // Default pattern for other frequencies
      daysToAdd = daysBetweenSessions;
      if (weeklySessionCount >= sessionsPerWeek) {
        // Add extra days to reach next week
        daysToAdd += extraDaysPattern;
        weeklySessionCount = 0;
      }
    }
    
    // Move to next session date
    currentDate.setDate(currentDate.getDate() + daysToAdd);
  }
  
  return dates;
}

/**
 * Create user plan sessions for a selected plan
 * @param userPlanId ID of the user plan
 * @param sessions Array of sessions from the plan
 * @param sessionsPerWeek Number of sessions per week
 * @returns Array of user plan session objects ready for database insertion
 */
export function createUserPlanSessions(
  userPlanId: number,
  sessions: Array<{ id: number }>,
  sessionsPerWeek = 3
) {
  const scheduledDates = generateScheduledDates(sessions.length, sessionsPerWeek);
  
  return sessions.map((session, index) => ({
    user_plan_id: userPlanId,
    session_id: session.id,
    scheduled_date: scheduledDates[index],
    completed: false,
    completed_at: null,
  }));
}