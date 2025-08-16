import type { Route } from "./+types/plans.$id.edit";
import { planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Edit Plan - Exercise Tracker` },
    { name: "description", content: "Edit plan plan details" },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  const planId = parseInt(params.id);
  if (isNaN(planId)) {
    throw new Response("Invalid plan ID", { status: 400 });
  }

  const plan = planQueries.getById(planId);
  if (!plan) {
    throw new Response("Plan not found", { status: 404 });
  }

  return { plan };
}

export async function action({ request, params }: Route.ActionArgs) {
  const planId = parseInt(params.id);
  if (isNaN(planId)) {
    throw new Response("Invalid plan ID", { status: 400 });
  }

  const formData = await request.formData();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const weekStartDate = formData.get("week_start_date") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!name?.trim()) {
    errors.name = "Plan name is required";
  }
  
  if (!weekStartDate?.trim()) {
    errors.week_start_date = "Week start date is required";
  }

  // Validate date format and ensure it's a Monday
  if (weekStartDate) {
    const date = new Date(weekStartDate);
    if (isNaN(date.getTime())) {
      errors.week_start_date = "Please enter a valid date";
    } else {
      const dayOfWeek = date.getDay();
      if (dayOfWeek !== 1) { // 1 = Monday
        errors.week_start_date = "Week start date must be a Monday";
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    // Verify plan exists
    const existingPlan = planQueries.getById(planId);
    if (!existingPlan) {
      throw new Response("Plan not found", { status: 404 });
    }

    // Update the plan
    planQueries.update(planId, {
      name: name.trim(),
      description: description?.trim() || undefined,
      week_start_date: weekStartDate,
    });

    return redirect("/plans");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to update plan. Please try again." 
      } 
    };
  }
}

export default function EditPlan({ loaderData }: Route.ComponentProps) {
  const { plan } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Format date for input field
  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const getPlanStatus = (startDate: string) => {
    const now = new Date();
    const weekStart = new Date(startDate);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    if (now >= weekStart && now <= weekEnd) return 'current';
    if (weekStart > now) return 'upcoming';
    return 'past';
  };

  const status = getPlanStatus(plan.week_start_date);
  const statusLabels = {
    current: 'Current Week',
    upcoming: 'Upcoming',
    past: 'Past'
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a 
            href="/plans" 
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to plans"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Plan</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <div className="max-w-lg mx-auto">
          <div className="glass-card-light rounded-lg shadow-xl p-6">
            <Form method="post" className="space-y-6">
              {/* Form-level error */}
              {actionData?.errors?.form && (
                <div className="bg-red-500/20 border border-red-400/30 rounded-lg p-4">
                  <p className="text-red-200 text-sm">{actionData.errors.form}</p>
                </div>
              )}

              {/* Current Status Info */}
              <div className="bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 border border-indigo-400/30 rounded-lg p-4">
                <h3 className="font-medium bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-1">Plan Status</h3>
                <p className="text-indigo-200 text-sm">
                  This plan is: <span className="font-medium">{statusLabels[status as keyof typeof statusLabels]}</span>
                </p>
                {status === 'past' && (
                  <p className="text-indigo-300 text-xs mt-1">
                    Note: This plan has already passed. Changes will not affect completed sessions.
                  </p>
                )}
              </div>

              {/* Plan Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-2">
                  Plan Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  defaultValue={plan.name}
                  className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                    actionData?.errors?.name ? 'border-red-400/50' : 'border-white/20'
                  }`}
                  placeholder="e.g., Badminton Training Week 1"
                  aria-invalid={actionData?.errors?.name ? 'true' : 'false'}
                  aria-describedby={actionData?.errors?.name ? 'name-error' : undefined}
                />
                {actionData?.errors?.name && (
                  <p id="name-error" className="mt-1 text-sm text-red-300">{actionData.errors.name}</p>
                )}
              </div>

              {/* Week Start Date */}
              <div>
                <label htmlFor="week_start_date" className="block text-sm font-medium text-gray-200 mb-2">
                  Week Start Date *
                </label>
                <input
                  type="date"
                  id="week_start_date"
                  name="week_start_date"
                  defaultValue={formatDateForInput(plan.week_start_date)}
                  className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-base text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                    actionData?.errors?.week_start_date ? 'border-red-400/50' : 'border-white/20'
                  }`}
                  aria-invalid={actionData?.errors?.week_start_date ? 'true' : 'false'}
                  aria-describedby={actionData?.errors?.week_start_date ? 'date-error' : undefined}
                />
                {actionData?.errors?.week_start_date && (
                  <p id="date-error" className="mt-1 text-sm text-red-300">{actionData.errors.week_start_date}</p>
                )}
                <p className="mt-1 text-sm text-gray-400">
                  Must be a Monday. The plan week will run Monday to Sunday.
                </p>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-200 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  defaultValue={plan.description || ""}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all resize-y"
                  placeholder="Describe your plan plan goals and structure..."
                />
                <p className="mt-1 text-sm text-gray-400">
                  Optional: Add details about the focus, intensity, or specific goals for this week.
                </p>
              </div>

              {/* Metadata Info */}
              <div className="bg-white/5 border border-white/20 rounded-lg p-4">
                <h3 className="font-medium bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-2">Plan Information</h3>
                <div className="text-sm text-gray-300 space-y-1">
                  <div className="flex justify-between">
                    <span>Created:</span>
                    <span>{new Date(plan.created_at).toLocaleDateString()}</span>
                  </div>
                  {plan.updated_at !== plan.created_at && (
                    <div className="flex justify-between">
                      <span>Last Updated:</span>
                      <span>{new Date(plan.updated_at).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-3 px-4 rounded-lg font-medium text-base hover:from-indigo-500 hover:to-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Updating Plan...
                    </span>
                  ) : (
                    'Update Plan'
                  )}
                </button>
              </div>

              {/* Management Actions */}
              <div className="bg-white/5 border border-white/20 rounded-lg p-4">
                <h3 className="font-medium bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-3">Manage Sessions</h3>
                <div className="flex gap-2">
                  <a
                    href={`/workout-sessions?plan_id=${plan.id}`}
                    className="flex-1 text-center bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg"
                  >
                    View Sessions
                  </a>
                  <a
                    href={`/workout-sessions/new?plan_id=${plan.id}`}
                    className="flex-1 text-center bg-gradient-to-r from-green-600 to-green-700 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-green-500 hover:to-green-600 transition-all shadow-lg"
                  >
                    Add Session
                  </a>
                </div>
              </div>
            </Form>
          </div>
        </div>
      </main>
    </div>
  );
}