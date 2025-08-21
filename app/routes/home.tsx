import type { Route } from "./+types/home";
import {
  userQueries,
  userPlanQueries,
  planQueries,
  sessionQueries,
  userPlanSessionQueries,
} from "~/db/queries";
import { useUser } from "@clerk/react-router";
import { redirect, useActionData } from "react-router";
import { createUserPlanSessions } from "~/utils/scheduling";

import { WelcomeHeader } from "~/components/home/WelcomeHeader";
import { PlanSelectionSection } from "~/components/home/PlanSelectionSection";
import { NoActivePlan } from "~/components/home/NoActivePlan";
import { SignInPrompt } from "~/components/home/SignInPrompt";
import { TodaysSessionCard } from "~/components/home/TodaysSessionCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard - Exercise Tracker" },
    { name: "description", content: "Your fitness dashboard" },
  ];
}

export async function action(args: Route.ActionArgs) {
  const { getAuth } = await import("@clerk/react-router/ssr.server");
  const auth = await getAuth(args);
  const { request } = args;

  if (!auth?.userId) {
    throw new Error("User not authenticated");
  }

  const formData = await request.formData();
  const intent = formData.get("intent") as string;
  const planId = formData.get("planId") as string;

  if (intent === "select_plan" && planId) {
    try {
      // Get or create user
      let user = userQueries.getByClerkId(auth.userId);
      if (!user) {
        // Create user if doesn't exist
        const userResult = userQueries.create({
          clerk_id: auth.userId,
          name: auth.sessionClaims?.name || "User",
          email: auth.sessionClaims?.email || "user@example.com",
        });
        user = userQueries.getByClerkId(auth.userId);
        if (!user) throw new Error("Failed to create user");
      }

      // Check if user already has this plan
      const existingUserPlan = userPlanQueries.getByUserId(auth.userId).find(
        (up) => up.plan_id === parseInt(planId)
      );

      if (existingUserPlan) {
        return { error: "You have already selected this plan" };
      }

      // Create user_plan entry
      const userPlanResult = userPlanQueries.create({
        user_id: auth.userId,
        plan_id: parseInt(planId),
        start_date: new Date().toISOString().split('T')[0],
        status: 'not_completed',
      });

      // Get the created user_plan ID
      const userPlan = userPlanQueries.getByUserId(auth.userId).find(
        (up) => up.plan_id === parseInt(planId)
      );

      if (!userPlan) {
        throw new Error("Failed to create user plan");
      }

      // Get all sessions for this plan
      const planSessions = sessionQueries.getByPlanId(parseInt(planId));

      if (planSessions.length > 0) {
        // Create scheduled sessions (3 per week starting from today)
        const userPlanSessions = createUserPlanSessions(
          userPlan.id,
          planSessions,
          3 // 3 sessions per week
        );

        // Insert all scheduled sessions
        userPlanSessionQueries.createMultiple(userPlanSessions);
      }

      // Update user's current_plan_id
      userQueries.update(user.id, {
        current_plan_id: parseInt(planId),
      });

      return redirect("/");
    } catch (error) {
      console.error("Error selecting plan:", error);
      return { error: "Failed to select plan. Please try again." };
    }
  }

  return { error: "Invalid action" };
}

export async function loader(args: Route.LoaderArgs) {
  const { getAuth } = await import("@clerk/react-router/ssr.server");
  const auth = await getAuth(args);

  if (!auth?.userId) {
    return {
      user: null,
      userData: null,
      userPlans: [],
      currentPlan: null,
      publishedPlans: [],
    };
  }

  try {
    const userData = userQueries.getByClerkId(auth.userId);
    const userPlans = userData ? userPlanQueries.getByUserId(auth.userId) : [];
    const currentPlan = userData?.current_plan_id
      ? planQueries.getById(userData.current_plan_id)
      : null;
    
    // Get published plans when user has no user_plans
    const publishedPlans = userPlans.length === 0 
      ? planQueries.getAll().filter(plan => plan.published)
      : [];

    // Get today's session if user has plans
    const todaysSession = userPlans.length > 0 
      ? userPlanSessionQueries.getTodaysSession(auth.userId)
      : null;

    return {
      user: auth,
      userData,
      userPlans,
      currentPlan,
      publishedPlans,
      todaysSession,
    };
  } catch (error) {
    console.error("Error loading home data:", error);
    return {
      user: auth,
      userData: null,
      userPlans: [],
      currentPlan: null,
      publishedPlans: [],
      todaysSession: null,
    };
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { user, userData, userPlans, currentPlan, publishedPlans, todaysSession } = loaderData;
  const actionData = useActionData<typeof action>();

  if (!user) {
    return <SignInPrompt />;
  }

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

          {userPlans.length === 0 ? (
            <PlanSelectionSection 
              publishedPlans={publishedPlans}
              actionError={actionData?.error}
            />
          ) : currentPlan ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Current Plan Card - TODO: Create component */}
              {/* Quick Stats - TODO: Create component */}
            </div>
          ) : (
            <NoActivePlan />
          )}
        </div>
      </main>
    </div>
  );
}
