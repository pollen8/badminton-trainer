import type { Route } from "./+types/workout-sessions.$id.edit";
import { sessionQueries, workoutQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Edit Workout Session - Exercise Tracker` },
    { name: "description", content: "Edit workout session details" },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  const sessionId = parseInt(params.id);
  if (isNaN(sessionId)) {
    throw new Response("Invalid session ID", { status: 400 });
  }

  const session = sessionQueries.getById(sessionId);
  if (!session) {
    throw new Response("Workout session not found", { status: 404 });
  }

  const workouts = workoutQueries.getAll();
  return { session, workouts };
}

export async function action({ request, params }: Route.ActionArgs) {
  const sessionId = parseInt(params.id);
  if (isNaN(sessionId)) {
    throw new Response("Invalid session ID", { status: 400 });
  }

  const formData = await request.formData();
  const intent = formData.get("intent");

  // Handle completion toggle
  if (intent === "toggle_complete") {
    try {
      const session = sessionQueries.getById(sessionId);
      if (!session) {
        throw new Response("Session not found", { status: 404 });
      }
      
      if (session.completed_at) {
        sessionQueries.uncomplete(sessionId);
      } else {
        sessionQueries.complete(sessionId);
      }
      
      return { success: true, message: session.completed_at ? "Session marked as incomplete" : "Session marked as complete" };
    } catch (error) {
      return { errors: { form: "Failed to update completion status. Please try again." } };
    }
  }

  const workoutId = formData.get("workout_id") as string;
  const name = formData.get("name") as string;
  const scheduledDate = formData.get("scheduled_date") as string;
  const notes = formData.get("notes") as string;
  const completed = formData.get("completed") === "on";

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

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    // Verify session exists
    const existingSession = sessionQueries.getById(sessionId);
    if (!existingSession) {
      throw new Response("Workout session not found", { status: 404 });
    }

    // Get current session to check completion status
    const currentSession = sessionQueries.getById(sessionId);
    
    // Update the session
    sessionQueries.update(sessionId, {
      workout_id: parseInt(workoutId),
      name: name.trim(),
      scheduled_date: scheduledDate,
      notes: notes?.trim() || undefined,
    });

    // Handle completion status change
    if (completed && !currentSession.completed_at) {
      sessionQueries.complete(sessionId);
    } else if (!completed && currentSession.completed_at) {
      sessionQueries.uncomplete(sessionId);
    }

    return redirect("/workout-sessions");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to update workout session. Please try again." 
      } 
    };
  }
}

export default function EditWorkoutSession({ loaderData }: Route.ComponentProps) {
  const { session, workouts } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Format date for input field
  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const getSessionStatus = (session: any) => {
    if (session.completed_at) return 'completed';
    
    const today = new Date();
    const sessionDate = new Date(session.scheduled_date);
    
    if (sessionDate.toDateString() === today.toDateString()) return 'today';
    if (sessionDate > today) return 'upcoming';
    return 'overdue';
  };

  const status = getSessionStatus(session);
  const statusLabels = {
    completed: 'Completed',
    today: 'Today',
    upcoming: 'Upcoming',
    overdue: 'Overdue'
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
          <h1 className="text-2xl font-bold text-gray-900">Edit Workout Session</h1>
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

            {/* Current Status Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-1">Session Status</h3>
              <p className="text-blue-800 text-sm">
                This session is: <span className="font-medium">{statusLabels[status as keyof typeof statusLabels]}</span>
              </p>
              {session.completed_at && (
                <p className="text-blue-700 text-xs mt-1">
                  Completed on: {new Date(session.completed_at).toLocaleDateString()}
                </p>
              )}
            </div>

            {/* Workout Plan Selection */}
            <div>
              <label htmlFor="workout_id" className="block text-sm font-medium text-gray-900 mb-2">
                Workout Plan *
              </label>
              <select
                id="workout_id"
                name="workout_id"
                defaultValue={session.workout_id}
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
                defaultValue={session.name}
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
                defaultValue={formatDateForInput(session.scheduled_date)}
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.scheduled_date ? 'border-red-300' : 'border-gray-300'
                }`}
                aria-invalid={actionData?.errors?.scheduled_date ? 'true' : 'false'}
                aria-describedBy={actionData?.errors?.scheduled_date ? 'date-error' : undefined}
              />
              {actionData?.errors?.scheduled_date && (
                <p id="date-error" className="mt-1 text-sm text-red-600">{actionData.errors.scheduled_date}</p>
              )}
              {status === 'completed' && (
                <p className="mt-1 text-sm text-yellow-600">
                  Note: This session has been completed. Changing the date won't affect completion status.
                </p>
              )}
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
                defaultValue={session.notes || ""}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                placeholder="Any specific goals, modifications, or reminders for this session..."
              />
              <p className="mt-1 text-sm text-gray-500">
                Optional: Add notes about focus areas, intensity level, or specific exercises planned.
              </p>
            </div>

            {/* Completion Status Checkbox */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="completed"
                  name="completed"
                  defaultChecked={!!session.completed_at}
                  className="w-5 h-5 text-green-600 border-2 border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                />
                <label htmlFor="completed" className="ml-3 text-sm font-medium text-gray-900">
                  Mark session as completed
                </label>
              </div>
              <p className="mt-2 text-sm text-gray-600 ml-8">
                {session.completed_at 
                  ? `Currently completed on ${new Date(session.completed_at).toLocaleDateString()}. Uncheck to mark as incomplete.`
                  : "Check this box when you've finished this workout session."
                }
              </p>
            </div>

            {/* Session Information */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Session Information</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span>{new Date(session.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Workout Plan:</span>
                  <span className="font-medium">{session.workout_name}</span>
                </div>
              </div>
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
                    Updating Session...
                  </span>
                ) : (
                  'Update Session'
                )}
              </button>
            </div>

            {/* Exercise Management Actions */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Manage Exercises</h3>
              <div className="flex gap-2">
                <a
                  href={`/exercise-sets?session_id=${session.id}`}
                  className="flex-1 text-center bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  View Exercise Sets
                </a>
                <a
                  href={`/exercise-sets/new?session_id=${session.id}`}
                  className="flex-1 text-center bg-green-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                >
                  Add Exercise
                </a>
              </div>
            </div>

          </Form>
        </div>
      </main>
    </div>
  );
}