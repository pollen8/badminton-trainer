import type { Route } from "./+types/onboarding.plan-selection";
import { userQueries, planQueries, userPlanQueries } from "~/db/queries";
import { Form, redirect, useActionData } from "react-router";
import { useUser } from "@clerk/react-router";
import { LuCheck, LuClock, LuTarget } from "react-icons/lu";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Choose Your Plan - Exercise Tracker" },
    { name: "description", content: "Select a workout plan to get started" },
  ];
}

export function loader() {
  const plans = planQueries.getAll().filter(plan => plan.published);
  return { plans };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const planId = formData.get("plan_id") as string;
  const clerkId = formData.get("clerk_id") as string;

  if (!planId || !clerkId) {
    return { error: "Please select a plan" };
  }

  try {
    // Update user's current plan and create user_plans entry
    const user = userQueries.getByClerkId(clerkId);
    if (user) {
      // Update user's current plan
      userQueries.update(user.id, {
        current_plan_id: parseInt(planId)
      });

      // Create entry in user_plans table
      userPlanQueries.create({
        user_id: clerkId,
        plan_id: parseInt(planId),
        start_date: new Date().toISOString().split('T')[0], // Today's date in YYYY-MM-DD format
        status: 'not_completed'
      });
    }

    return redirect("/");
  } catch (error) {
    return { error: "Failed to save plan selection. Please try again." };
  }
}

export default function PlanSelection({ loaderData }: Route.ComponentProps) {
  const { plans } = loaderData;
  const { user } = useUser();
  const actionData = useActionData<typeof action>();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
              Choose Your Workout Plan
            </h1>
            <p className="text-gray-300 mt-2">
              Select a plan that matches your fitness goals and experience level
            </p>
          </div>
        </div>
      </header>

      {/* Plan Selection */}
      <main className="px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {actionData?.error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-300 text-sm">{actionData.error}</p>
            </div>
          )}

          <Form method="post">
            <input type="hidden" name="clerk_id" value={user?.id || ""} />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <label key={plan.id} className="cursor-pointer">
                  <input
                    type="radio"
                    name="plan_id"
                    value={plan.id}
                    className="sr-only peer"
                    required
                  />
                  <div className="glass-card hover:bg-white/10 peer-checked:bg-indigo-500/20 peer-checked:border-indigo-400/50 transition-all duration-200 border-2 border-white/10 peer-checked:scale-105">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-xl font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                          {plan.name}
                        </h3>
                        <div className="w-5 h-5 rounded-full border-2 border-gray-400 peer-checked:border-indigo-400 peer-checked:bg-indigo-400 flex items-center justify-center opacity-0 peer-checked:opacity-100 transition-opacity">
                          <LuCheck className="w-3 h-3 text-white" />
                        </div>
                      </div>
                      
                      {plan.description && (
                        <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                          {plan.description}
                        </p>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <LuTarget className="w-4 h-4" />
                          <span>Structured workout plan</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <LuClock className="w-4 h-4" />
                          <span>Track your progress</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {plans.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-400 mb-4">No published plans available yet.</p>
                <a 
                  href="/"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Continue to App
                </a>
              </div>
            )}

            {plans.length > 0 && (
              <div className="mt-8 text-center">
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
                >
                  Start This Plan
                </button>
              </div>
            )}
          </Form>
        </div>
      </main>
    </div>
  );
}