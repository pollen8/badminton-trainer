import type { Route } from "./+types/workouts.$id.edit";
import { workoutQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Edit Workout - Exercise Tracker` },
    { name: "description", content: "Edit workout plan details" },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  const workoutId = parseInt(params.id);
  if (isNaN(workoutId)) {
    throw new Response("Invalid workout ID", { status: 400 });
  }

  const workout = workoutQueries.getById(workoutId);
  if (!workout) {
    throw new Response("Workout not found", { status: 404 });
  }

  return { workout };
}

export async function action({ request, params }: Route.ActionArgs) {
  const workoutId = parseInt(params.id);
  if (isNaN(workoutId)) {
    throw new Response("Invalid workout ID", { status: 400 });
  }

  const formData = await request.formData();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const weekStartDate = formData.get("week_start_date") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!name?.trim()) {
    errors.name = "Workout name is required";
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
    // Verify workout exists
    const existingWorkout = workoutQueries.getById(workoutId);
    if (!existingWorkout) {
      throw new Response("Workout not found", { status: 404 });
    }

    // Update the workout
    workoutQueries.update(workoutId, {
      name: name.trim(),
      description: description?.trim() || undefined,
      week_start_date: weekStartDate,
    });

    return redirect("/workouts");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to update workout. Please try again." 
      } 
    };
  }
}

export default function EditWorkout({ loaderData }: Route.ComponentProps) {
  const { workout } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Format date for input field
  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const getWorkoutStatus = (startDate: string) => {
    const now = new Date();
    const weekStart = new Date(startDate);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    if (now >= weekStart && now <= weekEnd) return 'current';
    if (weekStart > now) return 'upcoming';
    return 'past';
  };

  const status = getWorkoutStatus(workout.week_start_date);
  const statusLabels = {
    current: 'Current Week',
    upcoming: 'Upcoming',
    past: 'Past'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a 
            href="/workouts" 
            className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Back to workouts"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <h1 className="text-2xl font-bold text-gray-900">Edit Workout</h1>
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
              <h3 className="font-medium text-blue-900 mb-1">Workout Status</h3>
              <p className="text-blue-800 text-sm">
                This workout is: <span className="font-medium">{statusLabels[status as keyof typeof statusLabels]}</span>
              </p>
              {status === 'past' && (
                <p className="text-blue-700 text-xs mt-1">
                  Note: This workout has already passed. Changes will not affect completed sessions.
                </p>
              )}
            </div>

            {/* Workout Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-900 mb-2">
                Workout Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                defaultValue={workout.name}
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="e.g., Badminton Training Week 1"
                aria-invalid={actionData?.errors?.name ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.name ? 'name-error' : undefined}
              />
              {actionData?.errors?.name && (
                <p id="name-error" className="mt-1 text-sm text-red-600">{actionData.errors.name}</p>
              )}
            </div>

            {/* Week Start Date */}
            <div>
              <label htmlFor="week_start_date" className="block text-sm font-medium text-gray-900 mb-2">
                Week Start Date *
              </label>
              <input
                type="date"
                id="week_start_date"
                name="week_start_date"
                defaultValue={formatDateForInput(workout.week_start_date)}
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.week_start_date ? 'border-red-300' : 'border-gray-300'
                }`}
                aria-invalid={actionData?.errors?.week_start_date ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.week_start_date ? 'date-error' : undefined}
              />
              {actionData?.errors?.week_start_date && (
                <p id="date-error" className="mt-1 text-sm text-red-600">{actionData.errors.week_start_date}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Must be a Monday. The workout week will run Monday to Sunday.
              </p>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-900 mb-2">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                defaultValue={workout.description || ""}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                placeholder="Describe your workout plan goals and structure..."
              />
              <p className="mt-1 text-sm text-gray-500">
                Optional: Add details about the focus, intensity, or specific goals for this week.
              </p>
            </div>

            {/* Metadata Info */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Workout Information</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span>{new Date(workout.created_at).toLocaleDateString()}</span>
                </div>
                {workout.updated_at !== workout.created_at && (
                  <div className="flex justify-between">
                    <span>Last Updated:</span>
                    <span>{new Date(workout.updated_at).toLocaleDateString()}</span>
                  </div>
                )}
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
                    Updating Workout...
                  </span>
                ) : (
                  'Update Workout'
                )}
              </button>
            </div>

            {/* Management Actions */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Manage Sessions</h3>
              <div className="flex gap-2">
                <a
                  href={`/workout-sessions?workout_id=${workout.id}`}
                  className="flex-1 text-center bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  View Sessions
                </a>
                <a
                  href={`/workout-sessions/new?workout_id=${workout.id}`}
                  className="flex-1 text-center bg-green-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                >
                  Add Session
                </a>
              </div>
            </div>
          </Form>
        </div>
      </main>
    </div>
  );
}