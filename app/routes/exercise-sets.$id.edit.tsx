import type { Route } from "./+types/exercise-sets.$id.edit";
import { setQueries, exerciseQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Edit Exercise Set - Exercise Tracker` },
    { name: "description", content: "Edit exercise set details" },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  const setId = parseInt(params.id);
  if (isNaN(setId)) {
    throw new Response("Invalid exercise set ID", { status: 400 });
  }

  const exerciseSet = setQueries.getById(setId);
  if (!exerciseSet) {
    throw new Response("Exercise set not found", { status: 404 });
  }

  const exercises = exerciseQueries.getAll();
  return { exerciseSet, exercises };
}

export async function action({ request, params }: Route.ActionArgs) {
  const setId = parseInt(params.id);
  if (isNaN(setId)) {
    throw new Response("Invalid exercise set ID", { status: 400 });
  }

  const formData = await request.formData();
  
  // Log all form data for debugging
  console.log('Form data received:');
  for (const [key, value] of formData.entries()) {
    console.log(`${key}: "${value}"`);
  }
  
  const exerciseId = formData.get("exercise_id") as string;
  const setOrder = formData.get("set_order") as string;
  const targetReps = formData.get("target_reps") as string;
  const targetDurationSeconds = formData.get("target_duration_seconds") as string;
  const targetRestSeconds = formData.get("target_rest_seconds") as string;
  const actualReps = formData.get("actual_reps") as string;
  const actualDurationSeconds = formData.get("actual_duration_seconds") as string;
  const completed = formData.get("completed") === "on";
  const notes = formData.get("notes") as string;
  
  console.log('Parsed form values:');
  console.log({
    setId,
    exerciseId,
    setOrder,
    targetReps,
    targetDurationSeconds,
    targetRestSeconds,
    actualReps,
    actualDurationSeconds,
    completed,
    notes
  });

  // Validation
  const errors: Record<string, string> = {};
  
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
    // Verify exercise set exists
    const existingSet = setQueries.getById(setId);
    if (!existingSet) {
      throw new Response("Exercise set not found", { status: 404 });
    }

    // Prepare update data
    const updateData = {
      exercise_id: parseInt(exerciseId),
      set_order: parseInt(setOrder),
      target_reps: targetReps?.trim() ? parseInt(targetReps) : undefined,
      target_duration_seconds: targetDurationSeconds?.trim() ? parseInt(targetDurationSeconds) : undefined,
      target_rest_seconds: targetRestSeconds?.trim() ? parseInt(targetRestSeconds) : undefined,
      actual_reps: actualReps?.trim() ? parseInt(actualReps) : undefined,
      actual_duration_seconds: actualDurationSeconds?.trim() ? parseInt(actualDurationSeconds) : undefined,
      completed,
      notes: notes?.trim() || undefined,
    };

    // Update the exercise set
    const result = setQueries.update(setId, updateData);
    console.log('Update executed, affected rows:', result.changes);
    
    if (result.changes === 0) {
      console.log('No rows were updated - this suggests the WHERE clause may not be matching');
    }

    return redirect("/exercise-sets");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to update exercise set. Please try again." 
      } 
    };
  }
}

export default function EditExerciseSet({ loaderData }: Route.ComponentProps) {
  const { exerciseSet, exercises } = loaderData;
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
          <h1 className="text-2xl font-bold text-gray-900">Edit Exercise Set</h1>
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

            {/* Current Session Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-1">Session Information</h3>
              <p className="text-blue-800 text-sm">{exerciseSet.session_name}</p>
            </div>

            {/* Exercise Selection */}
            <div>
              <label htmlFor="exercise_id" className="block text-sm font-medium text-gray-900 mb-2">
                Exercise *
              </label>
              <select
                id="exercise_id"
                name="exercise_id"
                defaultValue={exerciseSet.exercise_id}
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
                defaultValue={exerciseSet.set_order}
                className={`w-full px-4 py-3 border rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  actionData?.errors?.set_order ? 'border-red-300' : 'border-gray-300'
                }`}
                aria-invalid={actionData?.errors?.set_order ? 'true' : 'false'}
                aria-describedby={actionData?.errors?.set_order ? 'order-error' : undefined}
              />
              {actionData?.errors?.set_order && (
                <p id="order-error" className="mt-1 text-sm text-red-600">{actionData.errors.set_order}</p>
              )}
            </div>

            {/* Target Values */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Target Values</h3>
              
              <div>
                <label htmlFor="target_reps" className="block text-sm font-medium text-gray-900 mb-2">
                  Target Reps
                </label>
                <input
                  type="number"
                  id="target_reps"
                  name="target_reps"
                  min="1"
                  defaultValue={exerciseSet.target_reps || ""}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 10"
                />
              </div>

              <div>
                <label htmlFor="target_duration_seconds" className="block text-sm font-medium text-gray-900 mb-2">
                  Target Duration (seconds)
                </label>
                <input
                  type="number"
                  id="target_duration_seconds"
                  name="target_duration_seconds"
                  min="1"
                  defaultValue={exerciseSet.target_duration_seconds || ""}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., 30"
                />
              </div>

              <div>
                <label htmlFor="target_rest_seconds" className="block text-sm font-medium text-gray-900 mb-2">
                  Rest Time (seconds)
                </label>
                <input
                  type="number"
                  id="target_rest_seconds"
                  name="target_rest_seconds"
                  min="0"
                  defaultValue={exerciseSet.target_rest_seconds || 60}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Actual Performance */}
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Actual Performance</h3>
              
              <div>
                <label htmlFor="actual_reps" className="block text-sm font-medium text-gray-900 mb-2">
                  Actual Reps
                </label>
                <input
                  type="number"
                  id="actual_reps"
                  name="actual_reps"
                  min="0"
                  defaultValue={exerciseSet.actual_reps || ""}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="How many reps completed?"
                />
              </div>

              <div>
                <label htmlFor="actual_duration_seconds" className="block text-sm font-medium text-gray-900 mb-2">
                  Actual Duration (seconds)
                </label>
                <input
                  type="number"
                  id="actual_duration_seconds"
                  name="actual_duration_seconds"
                  min="0"
                  defaultValue={exerciseSet.actual_duration_seconds || ""}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="How long did you hold/perform?"
                />
              </div>
            </div>

            {/* Completion Status */}
            <div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="completed"
                  name="completed"
                  defaultChecked={exerciseSet.completed}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                />
                <label htmlFor="completed" className="ml-2 text-sm font-medium text-gray-900">
                  Mark as completed
                </label>
              </div>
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
                defaultValue={exerciseSet.notes || ""}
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
                    Updating Exercise Set...
                  </span>
                ) : (
                  'Update Exercise Set'
                )}
              </button>
            </div>
          </Form>
        </div>
      </main>
    </div>
  );
}