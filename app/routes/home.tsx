import type { Route } from "./+types/home";
import {
  userQueries,
  userPlanQueries,
  planQueries,
  sessionQueries,
} from "~/db/queries";
import { userPlanSessionQueries } from "~/db/queries/userPlanSessionQueries-tauri";
import { redirect, useActionData } from "react-router";
import { useState, useEffect } from "react";
import { createUserPlanSessions } from "~/utils/scheduling";

import { WelcomeHeader } from "~/components/home/WelcomeHeader";
import { PlanSelectionSection } from "~/components/home/PlanSelectionSection";
import { NoActivePlan } from "~/components/home/NoActivePlan";
// Removed SignInPrompt - no auth needed in Tauri
import { TodaysSessionCard } from "~/components/home/TodaysSessionCard";
import { OverdueSessionCard } from "~/components/home/OverdueSessionCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard - Exercise Tracker" },
    { name: "description", content: "Your fitness dashboard" },
  ];
}

export async function clientAction(args: Route.ActionArgs) {
  console.log("clientAction called");

  const { request } = args;
  const formData = await request.formData();
  const intent = formData.get("intent") as string;
  const planId = formData.get("planId") as string;

  console.log("Action:", intent, "Plan:", planId);

  if (intent === "select_plan" && planId) {
    try {
      // For now, just simulate success
      console.log("Plan selection simulated");
      return redirect("/");
    } catch (error) {
      console.error("Error selecting plan:", error);
      return { error: "Failed to select plan. Please try again." };
    }
  }

  return { error: "Invalid action" };
}

export async function clientLoader(args: Route.LoaderArgs) {
  // In Tauri, this runs client-side but still needs to return data
  try {
    const publishedPlans = await planQueries.getPublished();
    return {
      publishedPlans,
    };
  } catch (error) {
    console.error("Error loading plans:", error);
    return {
      publishedPlans: [],
    };
  }
}

// Disable hydration for client-only routing
clientLoader.hydrate = false;

export default function Home({ loaderData }: Route.ComponentProps) {
  const { publishedPlans } = loaderData;
  const actionData = useActionData<typeof clientAction>();

  const [userData, setUserData] = useState(null);
  const [userPlans, setUserPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [todaysSession, setTodaysSession] = useState(null);
  const [overdueSessions, setOverdueSessions] = useState([]);
  const [loading, setLoading] = useState(false); // No auth loading needed

  // Remove auth-dependent logic for now
  // TODO: Implement simple user system or single-user mode

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
      <main className="px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <WelcomeHeader />

          {/* Today's Session Card - Show when user has a session today */}
          {todaysSession && (
            <div className="max-w-2xl mx-auto">
              <TodaysSessionCard session={todaysSession} />
            </div>
          )}

          {/* Overdue Sessions Card - Show when user has overdue sessions but prioritize below today's session */}
          {!todaysSession && overdueSessions && overdueSessions.length > 0 && (
            <div className="max-w-2xl mx-auto">
              <OverdueSessionCard sessions={overdueSessions} />
            </div>
          )}

          <PlanSelectionSection
            publishedPlans={publishedPlans}
            actionError={actionData?.error}
          />
        </div>
      </main>
    </div>
  );
}
