import type { Route } from "./+types/plans.new";
import { planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Plan - Exercise Tracker" },
    { name: "description", content: "Create a new plan plan" },
  ];
}

export async function action({ request }: Route.ActionArgs) {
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
    planQueries.create({
      name: name.trim(),
      description: description?.trim() || undefined,
      week_start_date: weekStartDate,
    });

    return redirect("/plans");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to create plan. Please try again." 
      } 
    };
  }
}

export default function NewPlan() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Get next Monday as default date
  const getNextMonday = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek; // If Sunday, next Monday is 1 day away
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + daysUntilMonday);
    return nextMonday.toISOString().split('T')[0];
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
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">New Plan</h1>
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

              {/* Plan Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-2">
                  Plan Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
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
                  defaultValue={getNextMonday()}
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
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all resize-y"
                  placeholder="Describe your plan goals and structure..."
                />
                <p className="mt-1 text-sm text-gray-400">
                  Optional: Add details about the focus, intensity, or specific goals for this week.
                </p>
              </div>

              {/* Plan Templates Info */}
              <div className="bg-gradient-to-r from-indigo-500/20 to-slate-500/20 border border-indigo-400/30 rounded-lg p-4">
                <h3 className="font-medium text-indigo-200 mb-2">Plan Structure</h3>
                <p className="text-indigo-300 text-sm leading-relaxed">
                  Based on your badminton plan, consider creating sessions for:
                </p>
                <ul className="text-indigo-300 text-sm mt-2 space-y-1 list-disc list-inside">
                  <li>Explosive Power & Agility (2 sessions per week)</li>
                  <li>Core Strength & Stability (1 session per week)</li>
                  <li>Active Recovery / Flexibility (2-3 sessions per week)</li>
                  <li>Rest Day (1 day per week)</li>
                </ul>
                <p className="text-indigo-400 text-xs mt-2">
                  After creating this plan, you'll be able to add individual sessions and exercise sets.
                </p>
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
                    Creating Plan...
                  </span>
                ) : (
                  'Create Plan'
                )}
              </button>
            </div>

              {/* Next Steps Info */}
              <div className="bg-white/5 border border-white/20 rounded-lg p-4">
                <h3 className="font-medium text-gray-200 mb-2">Next Steps</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  After creating your plan, you can:
                </p>
                <ol className="text-gray-300 text-sm mt-2 space-y-1 list-decimal list-inside">
                  <li>Add individual plan sessions for each day</li>
                  <li>Create exercise sets within each session</li>
                  <li>Track your performance as you complete plans</li>
                </ol>
              </div>
            </Form>
          </div>
        </div>
      </main>
    </div>
  );
}