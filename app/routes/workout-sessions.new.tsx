import type { Route } from "./+types/workout-sessions.new";
import { sessionQueries, workoutQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Workout Session - Exercise Tracker" },
    { name: "description", content: "Create a new workout session" },
  ];
}

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const workoutId = url.searchParams.get("workout_id");
  
  const workouts = workoutQueries.getAll();
  
  return { workouts, preselectedWorkoutId: workoutId };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const workoutId = formData.get("workout_id") as string;
  const name = formData.get("name") as string;
  const scheduledDate = formData.get("scheduled_date") as string;
  const notes = formData.get("notes") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!workoutId?.trim()) {
    errors.workout_id = "Workout plan is required";
  }
  
  if (!name?.trim()) {
    errors.name = "Session name is required";
  }
  
  if (!scheduledDate?.trim()) {
    errors.scheduled_date = "Scheduled date is required";
  }

  // Validate date is not in the past (allow today)
  if (scheduledDate) {
    const today = new Date();
    const sessionDate = new Date(scheduledDate);
    today.setHours(0, 0, 0, 0);
    sessionDate.setHours(0, 0, 0, 0);
    
    if (sessionDate < today) {
      errors.scheduled_date = "Session cannot be scheduled in the past";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    sessionQueries.create({
      workout_id: parseInt(workoutId),
      name: name.trim(),
      scheduled_date: scheduledDate,
      notes: notes?.trim() || undefined,
    });

    return redirect("/workout-sessions");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to create workout session. Please try again." 
      } 
    };
  }
}

export default function NewWorkoutSession({ loaderData }: Route.ComponentProps) {
  const { workouts, preselectedWorkoutId } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Get today's date as default
  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  // Common session types for badminton training
  const sessionTypes = [
    "Explosive Power & Agility",
    "Core Strength & Stability", 
    "Active Recovery",
    "Flexibility & Mobility",
    "Badminton Footwork",
    "Custom Session"
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="px-4 py-4 flex items-center">
          <a 
            href="/workout-sessions" 
            className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Back to workout sessions"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <h1 className="text-2xl font-bold text-gray-900">New Workout Session</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <div className="max-w-lg mx-auto">
          <Form method="post" className="space-y-6">
            {/* Form-level error */}
            {actionData?.errors?.form && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-800 text-sm">{actionData.errors.form}</p>
              </div>
            )}

            {/* Workout Plan Selection */}
            <div>
              <label htmlFor="workout_id" className="block text-sm font-medium text-gray-900 mb-2">
                Workout Plan *
              </label>
              <select
                id="workout_id"
                name="workout_id"
                defaultValue={preselectedWorkoutId || ""}
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.workout_id ? 'border-red-300' : 'border-gray-300'
                }`}
                aria-invalid={actionData?.errors?.workout_id ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.workout_id ? 'workout-error' : undefined}
              >
                <option value="">Select a workout plan</option>
                {workouts.map((workout: any) => (
                  <option key={workout.id} value={workout.id}>
                    {workout.name} - {new Date(workout.week_start_date).toLocaleDateString()}
                  </option>
                ))}
              </select>
              {actionData?.errors?.workout_id && (
                <p id="workout-error" className="mt-1 text-sm text-red-600">{actionData.errors.workout_id}</p>
              )}
            </div>

            {/* Session Name with Quick Options */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-900 mb-2">
                Session Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="e.g., Monday Morning Explosive Power"
                aria-invalid={actionData?.errors?.name ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.name ? 'name-error' : undefined}
              />
              {actionData?.errors?.name && (
                <p id="name-error" className="mt-1 text-sm text-red-600">{actionData.errors.name}</p>
              )}
              
              {/* Quick Name Options */}
              <div className="mt-2">
                <p className="text-xs text-gray-500 mb-2">Quick options:</p>
                <div className="flex flex-wrap gap-2">
                  {sessionTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        const input = document.getElementById('name') as HTMLInputElement;
                        if (input) input.value = type;
                      }}
                      className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full hover:bg-gray-200 transition-colors"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Scheduled Date */}
            <div>
              <label htmlFor="scheduled_date" className="block text-sm font-medium text-gray-900 mb-2">
                Scheduled Date *
              </label>
              <input
                type="date"
                id="scheduled_date"
                name="scheduled_date"
                defaultValue={getTodayDate()}
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.scheduled_date ? 'border-red-300' : 'border-gray-300'
                }`}
                aria-invalid={actionData?.errors?.scheduled_date ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.scheduled_date ? 'date-error' : undefined}
              />
              {actionData?.errors?.scheduled_date && (
                <p id="date-error" className="mt-1 text-sm text-red-600">{actionData.errors.scheduled_date}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Sessions cannot be scheduled in the past.
              </p>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-900 mb-2">
                Session Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                placeholder="Any specific goals, modifications, or reminders for this session..."
              />
              <p className="mt-1 text-sm text-gray-500">
                Optional: Add notes about focus areas, intensity level, or specific exercises planned.
              </p>
            </div>

            {/* Training Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">Session Planning Tips</h3>
              <ul className="text-blue-800 text-sm space-y-1 list-disc list-inside">
                <li>Schedule 3-4 structured sessions per week for optimal results</li>
                <li>Allow rest days between high-intensity sessions</li>
                <li>Plan sessions around your badminton games and tournaments</li>
                <li>Consider morning sessions for consistency and energy</li>
              </ul>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium text-base hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Session...
                  </span>
                ) : (
                  'Create Session'
                )}
              </button>
            </div>

            {/* Next Steps Info */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Next Steps</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                After creating this session, you can:
              </p>
              <ol className="text-gray-600 text-sm mt-2 space-y-1 list-decimal list-inside">
                <li>Add specific exercises to this session</li>
                <li>Set target reps, duration, and rest times</li>
                <li>Track your performance during the workout</li>
                <li>Mark the session as complete when finished</li>
              </ol>
            </div>
          </Form>
        </div>
      </main>
    </div>
  );
}