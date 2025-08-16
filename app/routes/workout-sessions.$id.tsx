import type { Route } from "./+types/workout-sessions.$id";
import { sessionQueries, setQueries, exerciseQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { useState, useEffect } from "react";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Workout Session Details - Exercise Tracker` },
    { name: "description", content: "View workout session details and exercises" },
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

  const exerciseSets = setQueries.getBySessionId(sessionId);
  const allExercises = exerciseQueries.getAll();
  
  return { session, exerciseSets, allExercises };
}

export async function action({ request, params }: Route.ActionArgs) {
  const sessionId = parseInt(params.id);
  const formData = await request.formData();
  const intent = formData.get("intent") as string;

  if (intent === "add_exercise") {
    const exerciseId = formData.get("exercise_id") as string;
    const targetReps = formData.get("target_reps") as string;
    const targetDurationSeconds = formData.get("target_duration_seconds") as string;
    const targetRestSeconds = formData.get("target_rest_seconds") as string;

    // Get the next set order
    const existingSets = setQueries.getBySessionId(sessionId);
    const nextSetOrder = existingSets.length + 1;

    // Validation
    const errors: Record<string, string> = {};
    if (!exerciseId?.trim()) {
      errors.exercise_id = "Exercise is required";
    }

    if (Object.keys(errors).length > 0) {
      return { errors };
    }

    try {
      setQueries.create({
        session_id: sessionId,
        exercise_id: parseInt(exerciseId),
        set_order: nextSetOrder,
        target_reps: targetReps ? parseInt(targetReps) : undefined,
        target_duration_seconds: targetDurationSeconds ? parseInt(targetDurationSeconds) : undefined,
        target_rest_seconds: targetRestSeconds ? parseInt(targetRestSeconds) : 60,
      });

      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to add exercise. Please try again." } };
    }
  }

  if (intent === "delete_exercise") {
    const setId = formData.get("set_id") as string;
    try {
      setQueries.softDelete(parseInt(setId));
      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to delete exercise. Please try again." } };
    }
  }

  if (intent === "edit_exercise") {
    const setId = formData.get("set_id") as string;
    const exerciseId = formData.get("exercise_id") as string;
    const setOrder = formData.get("set_order") as string;
    const targetReps = formData.get("target_reps") as string;
    const targetDurationSeconds = formData.get("target_duration_seconds") as string;
    const targetRestSeconds = formData.get("target_rest_seconds") as string;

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
      setQueries.update(parseInt(setId), {
        exercise_id: parseInt(exerciseId),
        set_order: parseInt(setOrder),
        target_reps: targetReps?.trim() ? parseInt(targetReps) : undefined,
        target_duration_seconds: targetDurationSeconds?.trim() ? parseInt(targetDurationSeconds) : undefined,
        target_rest_seconds: targetRestSeconds?.trim() ? parseInt(targetRestSeconds) : 60,
      });

      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to update exercise. Please try again." } };
    }
  }

  if (intent === "complete_exercise") {
    const setId = formData.get("set_id") as string;
    try {
      setQueries.complete(parseInt(setId));
      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to complete exercise. Please try again." } };
    }
  }

  return { error: "Invalid action" };
}

export default function WorkoutSessionDetails({ loaderData }: Route.ComponentProps) {
  const { session, exerciseSets, allExercises } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const [showAddForm, setShowAddForm] = useState(false);

  const getSessionStatus = (session: any) => {
    if (session.completed_at) return 'completed';
    
    const today = new Date();
    const sessionDate = new Date(session.scheduled_date);
    
    if (sessionDate.toDateString() === today.toDateString()) return 'today';
    if (sessionDate > today) return 'upcoming';
    return 'overdue';
  };

  const status = getSessionStatus(session);
  const statusColors = {
    completed: 'bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 border border-green-400/30',
    today: 'bg-gradient-to-r from-orange-500/20 to-orange-600/20 text-orange-200 border border-orange-400/30',
    upcoming: 'bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 border border-indigo-400/30',
    overdue: 'bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-200 border border-red-400/30'
  };

  const statusLabels = {
    completed: 'Completed',
    today: 'Today',
    upcoming: 'Upcoming',
    overdue: 'Overdue'
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Reset form after successful submission
  useEffect(() => {
    if (actionData?.success && navigation.state !== "submitting") {
      setShowAddForm(false);
    }
  }, [actionData?.success, navigation.state]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <a 
                href="/workout-sessions" 
                className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
                aria-label="Back to workout sessions"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </a>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">{session.name}</h1>
                <p className="text-sm text-gray-300">{session.plan_name}</p>
              </div>
            </div>
            <div className="flex gap-2">
              {!session.completed_at && (
                <a
                  href={`/workout-sessions/${session.id}/workout`}
                  className="bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-green-500 hover:to-green-600 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1M9 16h1m4 0h1m.92-1.08l-1.84-1.84M6.343 6.343l-1.414-1.414M18.071 6.343l1.414-1.414M6.343 17.657l-1.414 1.414M18.071 17.657l1.414 1.414" />
                  </svg>
                  Start Workout
                </a>
              )}
              <a
                href={`/workout-sessions/${session.id}/edit`}
                className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl"
              >
                Edit
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Session Info */}
      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-4">
          <div className="flex flex-wrap gap-3">
            <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full border ${statusColors[status as keyof typeof statusColors]}`}>
              {statusLabels[status as keyof typeof statusLabels]}
            </span>
            <span className="inline-block px-3 py-1 bg-white/10 text-gray-300 text-sm font-medium rounded-full border border-white/20">
              {formatDate(session.scheduled_date)}
            </span>
            {session.completed_at && (
              <span className="inline-block px-3 py-1 bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 text-sm font-medium rounded-full border border-green-400/30">
                Completed {formatDate(session.completed_at)}
              </span>
            )}
            <span className="inline-block px-3 py-1 bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-200 text-sm font-medium rounded-full border border-purple-400/30">
              {exerciseSets.length} exercise{exerciseSets.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Exercises Section */}
          <div className="glass-card-light rounded-lg shadow-xl">
            <div className="p-4 border-b border-white/20">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Exercises</h2>
                {!showAddForm && (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Exercise
                  </button>
                )}
              </div>
            </div>

            {/* Add Exercise Form */}
            {showAddForm && (
              <div className="p-4 bg-white/5 border-b border-white/10">
                <Form method="post" className="space-y-4">
                  <input type="hidden" name="intent" value="add_exercise" />
                  
                  {actionData?.errors?.form && (
                    <div className="bg-red-500/20 border border-red-400/30 rounded-lg p-3">
                      <p className="text-red-200 text-sm">{actionData.errors.form}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Exercise Selection */}
                    <div>
                      <label htmlFor="exercise_id" className="block text-sm font-medium text-gray-200 mb-1">
                        Exercise *
                      </label>
                      <select
                        id="exercise_id"
                        name="exercise_id"
                        className={`w-full px-3 py-2 bg-white/10 border rounded-lg text-sm text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                          actionData?.errors?.exercise_id ? 'border-red-400/50' : 'border-white/20'
                        }`}
                      >
                        <option value="" className="bg-gray-800">Select an exercise</option>
                        {allExercises.map(exercise => (
                          <option key={exercise.id} value={exercise.id} className="bg-gray-800">
                            {exercise.name} ({exercise.category})
                          </option>
                        ))}
                      </select>
                      {actionData?.errors?.exercise_id && (
                        <p className="mt-1 text-sm text-red-300">{actionData.errors.exercise_id}</p>
                      )}
                    </div>

                    {/* Target Reps */}
                    <div>
                      <label htmlFor="target_reps" className="block text-sm font-medium text-gray-200 mb-1">
                        Target Reps
                      </label>
                      <input
                        type="number"
                        id="target_reps"
                        name="target_reps"
                        min="1"
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                        placeholder="e.g., 10"
                      />
                    </div>

                    {/* Target Duration */}
                    <div>
                      <label htmlFor="target_duration_seconds" className="block text-sm font-medium text-gray-200 mb-1">
                        Duration (seconds)
                      </label>
                      <input
                        type="number"
                        id="target_duration_seconds"
                        name="target_duration_seconds"
                        min="1"
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                        placeholder="e.g., 30"
                      />
                    </div>

                    {/* Rest Time */}
                    <div>
                      <label htmlFor="target_rest_seconds" className="block text-sm font-medium text-gray-200 mb-1">
                        Rest (seconds)
                      </label>
                      <input
                        type="number"
                        id="target_rest_seconds"
                        name="target_rest_seconds"
                        min="0"
                        defaultValue="60"
                        className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                      />
                    </div>
                  </div>


                  {/* Form Actions */}
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={navigation.state === "submitting"}
                      className="bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-green-500 hover:to-green-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
                    >
                      {navigation.state === "submitting" ? "Adding..." : "Add Exercise"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="bg-white/10 text-gray-300 px-4 py-2 rounded-lg font-medium text-sm hover:bg-white/20 hover:text-white transition-all border border-white/20"
                    >
                      Cancel
                    </button>
                  </div>
                </Form>
              </div>
            )}

            {/* Exercise List */}
            <div className="divide-y divide-white/10">
              {exerciseSets.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-gray-400 mb-2">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-200 mb-1">No exercises added yet</h3>
                  <p className="text-gray-400 mb-4">Add your first exercise to get started with this session.</p>
                  {!showAddForm && (
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl"
                    >
                      Add Exercise
                    </button>
                  )}
                </div>
              ) : (
                exerciseSets.map((exerciseSet: any, index: number) => (
                  <ExerciseSetCard 
                    key={exerciseSet.id} 
                    exerciseSet={exerciseSet} 
                    index={index}
                    sessionId={session.id}
                    allExercises={allExercises}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ExerciseSetCard({ exerciseSet, index, sessionId, allExercises }: { exerciseSet: any; index: number; sessionId: number; allExercises: any[] }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const navigation = useNavigation();
  const actionData = useActionData<typeof action>();

  // Reset editing state after successful submission
  useEffect(() => {
    if (actionData?.success && navigation.state !== "submitting") {
      setIsEditing(false);
      setShowDeleteConfirm(false);
    }
  }, [actionData?.success, navigation.state]);

  if (isEditing) {
    return (
      <div className="p-4 bg-white/5 border-t border-white/10">
        <Form method="post" className="space-y-4">
          <input type="hidden" name="intent" value="edit_exercise" />
          <input type="hidden" name="set_id" value={exerciseSet.id} />
          
          <div className="flex items-center gap-3 mb-4">
            <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
              {index + 1}
            </span>
            <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Exercise</h3>
          </div>

          <div className="ml-11 space-y-4">
            {/* Exercise Selection */}
            <div>
              <label htmlFor="exercise_id" className="block text-sm font-medium text-gray-200 mb-1">
                Exercise *
              </label>
              <select
                id="exercise_id"
                name="exercise_id"
                defaultValue={exerciseSet.exercise_id}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
              >
                <option value="" className="bg-gray-800">Select an exercise</option>
                {allExercises.map(exercise => (
                  <option key={exercise.id} value={exercise.id} className="bg-gray-800">
                    {exercise.name} ({exercise.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Set Order */}
            <div>
              <label htmlFor="set_order" className="block text-sm font-medium text-gray-200 mb-1">
                Set Order *
              </label>
              <input
                type="number"
                id="set_order"
                name="set_order"
                min="1"
                defaultValue={exerciseSet.set_order}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
              />
            </div>

            {/* Target Values in a grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="target_reps" className="block text-sm font-medium text-gray-200 mb-1">
                  Target Reps
                </label>
                <input
                  type="number"
                  id="target_reps"
                  name="target_reps"
                  min="1"
                  defaultValue={exerciseSet.target_reps || ""}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                  placeholder="e.g., 10"
                />
              </div>

              <div>
                <label htmlFor="target_duration_seconds" className="block text-sm font-medium text-gray-200 mb-1">
                  Duration (seconds)
                </label>
                <input
                  type="number"
                  id="target_duration_seconds"
                  name="target_duration_seconds"
                  min="1"
                  defaultValue={exerciseSet.target_duration_seconds || ""}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                  placeholder="e.g., 30"
                />
              </div>

              <div>
                <label htmlFor="target_rest_seconds" className="block text-sm font-medium text-gray-200 mb-1">
                  Rest (seconds)
                </label>
                <input
                  type="number"
                  id="target_rest_seconds"
                  name="target_rest_seconds"
                  min="0"
                  defaultValue={exerciseSet.target_rest_seconds || 60}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                />
              </div>
            </div>


            {/* Error Message */}
            {actionData?.errors?.form && (
              <div className="bg-red-500/20 border border-red-400/30 rounded-lg p-3">
                <p className="text-red-200 text-sm">{actionData.errors.form}</p>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={navigation.state === "submitting"}
                className="bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-green-500 hover:to-green-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
              >
                {navigation.state === "submitting" ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-white/10 text-gray-300 px-4 py-2 rounded-lg font-medium text-sm hover:bg-white/20 hover:text-white transition-all border border-white/20"
              >
                Cancel
              </button>
            </div>
          </div>
        </Form>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
              {index + 1}
            </span>
            <div>
              <h3 className="font-semibold text-gray-200">{exerciseSet.exercise_name}</h3>
              <p className="text-sm text-gray-400">{exerciseSet.category}</p>
            </div>
            {exerciseSet.completed && (
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
            )}
          </div>
          
          <div className="ml-11">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              {exerciseSet.target_reps && (
                <div>
                  <span className="text-gray-400">Reps:</span>
                  <span className="ml-1 font-medium text-gray-200">{exerciseSet.target_reps}</span>
                </div>
              )}
              {exerciseSet.target_duration_seconds && (
                <div>
                  <span className="text-gray-400">Duration:</span>
                  <span className="ml-1 font-medium text-gray-200">{exerciseSet.target_duration_seconds}s</span>
                </div>
              )}
              {exerciseSet.target_rest_seconds && (
                <div>
                  <span className="text-gray-400">Rest:</span>
                  <span className="ml-1 font-medium text-gray-200">{exerciseSet.target_rest_seconds}s</span>
                </div>
              )}
              <div>
                <span className="text-gray-400">Status:</span>
                <span className={`ml-1 font-medium ${exerciseSet.completed ? 'text-green-300' : 'text-gray-300'}`}>
                  {exerciseSet.completed ? 'Complete' : 'Pending'}
                </span>
              </div>
            </div>
            
          </div>
        </div>

        <div className="ml-3 flex items-center gap-1">
          {!exerciseSet.completed && (
            <Form method="post" className="inline">
              <input type="hidden" name="intent" value="complete_exercise" />
              <input type="hidden" name="set_id" value={exerciseSet.id} />
              <button
                type="submit"
                className="p-2 hover:bg-green-500/20 rounded-lg transition-colors text-green-400 hover:text-green-300"
                aria-label="Mark as complete"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </button>
            </Form>
          )}
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 hover:bg-indigo-500/20 rounded-lg transition-colors text-indigo-400 hover:text-indigo-300"
            aria-label="Edit exercise"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
            aria-label="Delete exercise"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card-light rounded-lg p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-2">Delete Exercise</h3>
            <p className="text-gray-300 mb-4">
              Are you sure you want to remove "{exerciseSet.exercise_name}" from this session? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 bg-white/10 text-gray-300 border border-white/20 rounded-lg hover:bg-white/20 hover:text-white transition-all"
              >
                Cancel
              </button>
              <Form method="post" className="flex-1">
                <input type="hidden" name="intent" value="delete_exercise" />
                <input type="hidden" name="set_id" value={exerciseSet.id} />
                <button
                  type="submit"
                  disabled={navigation.state === "submitting"}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-lg hover:from-red-500 hover:to-red-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
                >
                  {navigation.state === "submitting" ? "Deleting..." : "Delete"}
                </button>
              </Form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}