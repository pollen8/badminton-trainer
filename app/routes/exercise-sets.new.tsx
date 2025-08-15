import type { Route } from "./+types/exercise-sets.new";
import { setQueries, exerciseQueries, sessionQueries, workoutQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Exercise Set - Exercise Tracker" },
    { name: "description", content: "Create a new exercise set" },
  ];
}

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const sessionId = url.searchParams.get("session_id");
  
  const exercises = exerciseQueries.getAll();
  const sessions = sessionQueries.getWithExerciseCount();
  
  return { exercises, sessions, preselectedSessionId: sessionId };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const sessionId = formData.get("session_id") as string;
  const exerciseId = formData.get("exercise_id") as string;
  const setOrder = formData.get("set_order") as string;
  const targetReps = formData.get("target_reps") as string;
  const targetDurationSeconds = formData.get("target_duration_seconds") as string;
  const targetRestSeconds = formData.get("target_rest_seconds") as string;
  const notes = formData.get("notes") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!sessionId?.trim()) {
    errors.session_id = "Session is required";
  }
  
  if (!exerciseId?.trim()) {
    errors.exercise_id = "Exercise is required";
  }
  
  if (!setOrder?.trim()) {
    errors.set_order = "Set order is required";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    setQueries.create({
      session_id: parseInt(sessionId),
      exercise_id: parseInt(exerciseId),
      set_order: parseInt(setOrder),
      target_reps: targetReps ? parseInt(targetReps) : undefined,
      target_duration_seconds: targetDurationSeconds ? parseInt(targetDurationSeconds) : undefined,
      target_rest_seconds: targetRestSeconds ? parseInt(targetRestSeconds) : 60,
      notes: notes?.trim() || undefined,
    });

    return redirect("/exercise-sets");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to create exercise set. Please try again." 
      } 
    };
  }
}

export default function NewExerciseSet({ loaderData }: Route.ComponentProps) {
  const { exercises, sessions, preselectedSessionId } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a 
            href="/exercise-sets" 
            className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Back to exercise sets"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <h1 className="text-2xl font-bold text-gray-900">New Exercise Set</h1>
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

            {/* Session Selection */}
            <div>
              <label htmlFor="session_id" className="block text-sm font-medium text-gray-900 mb-2">
                Workout Session *
              </label>
              <select
                id="session_id"
                name="session_id"
                defaultValue={preselectedSessionId || ""}
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.session_id ? 'border-red-300' : 'border-gray-300'
                }`}
                aria-invalid={actionData?.errors?.session_id ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.session_id ? 'session-error' : undefined}
              >
                <option value="">Select a workout session</option>
                {sessions.map((session: any) => {
                  const sessionDate = new Date(session.scheduled_date).toLocaleDateString();
                  const status = session.completed_at ? '✓' : '';
                  return (
                    <option key={session.id} value={session.id}>
                      {status} {session.name} ({session.workout_name}) - {sessionDate}
                    </option>
                  );
                })}
              </select>
              {actionData?.errors?.session_id && (
                <p id="session-error" className="mt-1 text-sm text-red-600">{actionData.errors.session_id}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Choose the workout session for this exercise set. ✓ indicates completed sessions.
              </p>
              {sessions.length === 0 && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 text-sm">
                    No workout sessions found. <a href="/workout-sessions/new" className="text-blue-600 hover:text-blue-700 underline">Create a session first</a>.
                  </p>
                </div>
              )}
            </div>

            {/* Exercise Selection */}
            <div>
              <label htmlFor="exercise_id" className="block text-sm font-medium text-gray-900 mb-2">
                Exercise *
              </label>
              <select
                id="exercise_id"
                name="exercise_id"
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.exercise_id ? 'border-red-300' : 'border-gray-300'
                }`}
                aria-invalid={actionData?.errors?.exercise_id ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.exercise_id ? 'exercise-error' : undefined}
              >
                <option value="">Select an exercise</option>
                {exercises.map(exercise => (
                  <option key={exercise.id} value={exercise.id}>{exercise.name}</option>
                ))}
              </select>
              {actionData?.errors?.exercise_id && (
                <p id="exercise-error" className="mt-1 text-sm text-red-600">{actionData.errors.exercise_id}</p>
              )}
            </div>

            {/* Set Order */}
            <div>
              <label htmlFor="set_order" className="block text-sm font-medium text-gray-900 mb-2">
                Set Order *
              </label>
              <input
                type="number"
                id="set_order"
                name="set_order"
                min="1"
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.set_order ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="1"
                aria-invalid={actionData?.errors?.set_order ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.set_order ? 'order-error' : undefined}
              />
              {actionData?.errors?.set_order && (
                <p id="order-error" className="mt-1 text-sm text-red-600">{actionData.errors.set_order}</p>
              )}
            </div>

            {/* Target Reps */}
            <div>
              <label htmlFor="target_reps" className="block text-sm font-medium text-gray-900 mb-2">
                Target Reps
              </label>
              <input
                type="number"
                id="target_reps"
                name="target_reps"
                min="1"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 10"
              />
            </div>

            {/* Target Duration */}
            <div>
              <label htmlFor="target_duration_seconds" className="block text-sm font-medium text-gray-900 mb-2">
                Target Duration (seconds)
              </label>
              <input
                type="number"
                id="target_duration_seconds"
                name="target_duration_seconds"
                min="1"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 30"
              />
              <p className="mt-1 text-sm text-gray-500">For time-based exercises like planks</p>
            </div>

            {/* Target Rest */}
            <div>
              <label htmlFor="target_rest_seconds" className="block text-sm font-medium text-gray-900 mb-2">
                Rest Time (seconds)
              </label>
              <input
                type="number"
                id="target_rest_seconds"
                name="target_rest_seconds"
                min="0"
                defaultValue="60"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="60"
              />
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-900 mb-2">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                placeholder="Any specific notes for this set..."
              />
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
                    Creating Exercise Set...
                  </span>
                ) : (
                  'Create Exercise Set'
                )}
              </button>
            </div>
          </Form>
        </div>
      </main>
    </div>
  );
}