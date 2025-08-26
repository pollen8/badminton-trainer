import type { Route } from "./+types/congratulations";
import { userPlanQueries } from "~/db/queries";
import { userPlanSessionQueries } from "~/db/queries/userPlanSessionQueries-tauri";
import { redirect } from "react-router";
import { PlanCompleteCard } from "~/components/congratulations/PlanCompleteCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Congratulations! - Exercise Tracker" },
    { name: "description", content: "Plan completed successfully!" },
  ];
}

export async function loader(args: Route.LoaderArgs) {
  const { request } = args;

  const url = new URL(request.url);
  const userPlanId = url.searchParams.get("userPlanId");

  if (!userPlanId) {
    return redirect("/");
  }

  try {
    // Get the user plan details
    const userPlan = userPlanQueries.getById(parseInt(userPlanId));
    const userId = "1"; // Hardcoded user ID since we removed authentication
    
    if (!userPlan || userPlan.user_id !== userId) {
      return redirect("/");
    }

    // Get completion stats
    const completionStats = await userPlanSessionQueries.checkPlanCompletion(userId, parseInt(userPlanId));
    
    if (!completionStats || completionStats.total_sessions !== completionStats.completed_sessions) {
      // Plan is not actually complete, redirect to home
      return redirect("/");
    }

    // Calculate days to complete
    const startDate = new Date(userPlan.start_date);
    const completionDate = new Date(); // Use current date as completion date
    const daysToComplete = Math.ceil((completionDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    return {
      planName: completionStats.plan_name || userPlan.plan_name,
      totalSessions: completionStats.total_sessions,
      completionDate: completionDate.toISOString(),
      daysToComplete: Math.max(daysToComplete, 1), // At least 1 day
      userPlan,
    };
  } catch (error) {
    console.error("Error loading congratulations data:", error);
    return redirect("/");
  }
}

export default function Congratulations({ loaderData }: Route.ComponentProps) {
  const { planName, totalSessions, completionDate, daysToComplete } = loaderData;

  return (
    <PlanCompleteCard 
      planName={planName}
      totalSessions={totalSessions}
      completionDate={completionDate}
      daysToComplete={daysToComplete}
    />
  );
}