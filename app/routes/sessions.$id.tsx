import { sessionQueries, setQueries, exerciseQueries } from "~/db/queries";
import { useParams } from "react-router";
import { useState, useEffect } from "react";
import {
  LuZap,
  LuChevronLeft,
  LuPlus,
  LuPencil,
  LuTrash2,
  LuCheck,
  LuGripVertical,
} from "react-icons/lu";

export function meta() {
  return [
    { title: `Workout Session Details - Exercise Tracker` },
    {
      name: "description",
      content: "View workout session details and exercises",
    },
  ];
}

export default function SessionDetails() {
  const params = useParams();
  const [session, setSession] = useState(null);
  const [exerciseSets, setExerciseSets] = useState([]);
  const [allExercises, setAllExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionData, setActionData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  // Load data on mount and when params change
  useEffect(() => {
    const loadData = async () => {
      const sessionId = parseInt(params.id!);
      if (isNaN(sessionId)) {
        setLoading(false);
        return;
      }

      try {
        const sessionData = await sessionQueries.getById(sessionId);
        if (!sessionData) {
          setSession(null);
          setExerciseSets([]);
        } else {
          setSession(sessionData);
          const exerciseSetsData = await setQueries.getBySessionId(sessionId);
          setExerciseSets(exerciseSetsData);
        }
        const allExercisesData = await exerciseQueries.getAll();
        setAllExercises(allExercisesData);
      } catch (error) {
        console.error('Error loading session data:', error);
        setSession(null);
        setExerciseSets([]);
        setAllExercises([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [params.id]);

  const handleFormSubmit = async (formData: FormData) => {
    const sessionId = parseInt(params.id!);
    const intent = formData.get("intent") as string;
    
    setIsSubmitting(true);
    setActionData(null);

    try {
      if (intent === "add_exercise") {
        const exerciseId = formData.get("exercise_id") as string;
        const targetReps = formData.get("target_reps") as string;
        const targetDurationSeconds = formData.get("target_duration_seconds") as string;
        const targetRestSeconds = formData.get("target_rest_seconds") as string;

        const existingSets = setQueries.getBySessionId(sessionId);
        const nextSetOrder = existingSets.length + 1;

        const errors: Record<string, string> = {};
        if (!exerciseId?.trim()) {
          errors.exercise_id = "Exercise is required";
        }

        if (Object.keys(errors).length > 0) {
          setActionData({ errors });
          return;
        }

        setQueries.create({
          session_id: sessionId,
          exercise_id: parseInt(exerciseId),
          set_order: nextSetOrder,
          target_reps: targetReps ? parseInt(targetReps) : undefined,
          target_duration_seconds: targetDurationSeconds ? parseInt(targetDurationSeconds) : undefined,
          target_rest_seconds: targetRestSeconds ? parseInt(targetRestSeconds) : 60,
        });

        const updatedExerciseSets = await setQueries.getBySessionId(sessionId);
        setExerciseSets(updatedExerciseSets);
        setActionData({ success: true });
        setShowAddForm(false);
      }

      if (intent === "delete_exercise") {
        const setId = formData.get("set_id") as string;
        setQueries.softDelete(parseInt(setId));
        const updatedExerciseSets = await setQueries.getBySessionId(sessionId);
        setExerciseSets(updatedExerciseSets);
        setActionData({ success: true });
      }

      if (intent === "edit_exercise") {
        const setId = formData.get("set_id") as string;
        const exerciseId = formData.get("exercise_id") as string;
        const setOrder = formData.get("set_order") as string;
        const targetReps = formData.get("target_reps") as string;
        const targetDurationSeconds = formData.get("target_duration_seconds") as string;
        const targetRestSeconds = formData.get("target_rest_seconds") as string;

        const errors: Record<string, string> = {};
        if (!exerciseId?.trim()) {
          errors.exercise_id = "Exercise is required";
        }
        if (!setOrder?.trim()) {
          errors.set_order = "Set order is required";
        }

        if (Object.keys(errors).length > 0) {
          setActionData({ errors });
          return;
        }

        setQueries.update(parseInt(setId), {
          exercise_id: parseInt(exerciseId),
          set_order: parseInt(setOrder),
          target_reps: targetReps?.trim() ? parseInt(targetReps) : undefined,
          target_duration_seconds: targetDurationSeconds?.trim() ? parseInt(targetDurationSeconds) : undefined,
          target_rest_seconds: targetRestSeconds?.trim() ? parseInt(targetRestSeconds) : 60,
        });

        const updatedExerciseSets = await setQueries.getBySessionId(sessionId);
        setExerciseSets(updatedExerciseSets);
        setActionData({ success: true });
      }

      if (intent === "complete_exercise") {
        const setId = formData.get("set_id") as string;
        setQueries.complete(parseInt(setId));
        const updatedExerciseSets = await setQueries.getBySessionId(sessionId);
        setExerciseSets(updatedExerciseSets);
        setActionData({ success: true });
      }

      if (intent === "reorder_exercises") {
        const orderData = formData.get("order") as string;
        const orderArray = JSON.parse(orderData);
        orderArray.forEach((item: { id: number; order: number }) => {
          setQueries.update(item.id, { set_order: item.order });
        });
        const updatedExerciseSets = await setQueries.getBySessionId(sessionId);
        setExerciseSets(updatedExerciseSets);
        setActionData({ success: true });
      }
    } catch (error) {
      setActionData({ errors: { form: "Operation failed. Please try again." } });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDropTargetIndex(null);
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;

    const newItems = [...exerciseSets];
    const [movedItem] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, movedItem);

    // Submit reorder to server
    const orderedItems = newItems.map((item, index) => ({
      id: item.id,
      order: index + 1,
    }));

    const formData = new FormData();
    formData.set("intent", "reorder_exercises");
    formData.set("order", JSON.stringify(orderedItems));
    handleFormSubmit(formData);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Reset form after successful submission
  useEffect(() => {
    if (actionData?.success) {
      setShowAddForm(false);
    }
  }, [actionData?.success]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!session) {
    return <div className="min-h-screen flex items-center justify-center">Session not found</div>;
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <a
                href="/sessions"
                className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
                aria-label="Back to workout sessions"
              >
                <LuChevronLeft className="w-5 h-5" />
              </a>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                  {session.name}
                </h1>
                <p className="text-sm text-gray-300">{session.plan_name}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={`/sessions/${session.id}/edit`}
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
            <span className="inline-block px-3 py-1 bg-white/10 text-gray-300 text-sm font-medium rounded-full border border-white/20">
              Created {formatDate(session.created_at)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Exercises Section */}
          <div className="glass-card-light rounded-lg shadow-xl">
            <div className="p-4 border-b border-white/20 h-20">
              <div className="flex items-center justify-between h-full">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                    Exercises
                  </h2>
                  <div className="flex items-center gap-1 px-2 py-1 bg-indigo-500/20 text-indigo-200 rounded-full border border-indigo-400/30">
                    <LuZap className="w-3 h-3" />
                    <span className="text-xs font-medium">
                      {exerciseSets.length}
                    </span>
                  </div>
                </div>
                {!showAddForm && (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    <LuPlus className="w-4 h-4" />
                    Add Exercise
                  </button>
                )}
              </div>
            </div>

            {/* Add Exercise Form */}
            <div
              className={`overflow-hidden transition-all duration-300 ease-out bg-white/5 border-b border-white/10 ${
                showAddForm ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <div className="p-4">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleFormSubmit(formData);
                }} className="space-y-4">
                  <input type="hidden" name="intent" value="add_exercise" />

                  {actionData?.errors?.form && (
                    <div className="bg-red-500/20 border border-red-400/30 rounded-lg p-3">
                      <p className="text-red-200 text-sm">
                        {actionData.errors.form}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Exercise Selection */}
                    <div>
                      <label
                        htmlFor="exercise_id"
                        className="block text-sm font-medium text-gray-200 mb-1"
                      >
                        Exercise *
                      </label>
                      <select
                        id="exercise_id"
                        name="exercise_id"
                        className={`w-full px-3 py-2 bg-white/10 border rounded-lg text-sm text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                          actionData?.errors?.exercise_id
                            ? "border-red-400/50"
                            : "border-white/20"
                        }`}
                      >
                        <option value="" className="bg-gray-800">
                          Select an exercise
                        </option>
                        {allExercises.map((exercise) => (
                          <option
                            key={exercise.id}
                            value={exercise.id}
                            className="bg-gray-800"
                          >
                            {exercise.name} ({exercise.category})
                          </option>
                        ))}
                      </select>
                      {actionData?.errors?.exercise_id && (
                        <p className="mt-1 text-sm text-red-300">
                          {actionData.errors.exercise_id}
                        </p>
                      )}
                    </div>

                    {/* Target Reps */}
                    <div>
                      <label
                        htmlFor="target_reps"
                        className="block text-sm font-medium text-gray-200 mb-1"
                      >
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
                      <label
                        htmlFor="target_duration_seconds"
                        className="block text-sm font-medium text-gray-200 mb-1"
                      >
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
                      <label
                        htmlFor="target_rest_seconds"
                        className="block text-sm font-medium text-gray-200 mb-1"
                      >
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
                      disabled={isSubmitting}
                      className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
                    >
                      {isSubmitting ? "Adding..." : "Add Exercise"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="text-gray-300 px-4 py-2 font-medium text-sm hover:text-white hover:underline transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Exercise List */}
            <div>
              {exerciseSets.length === 0 ? (
                <div className="p-8 text-center border-t border-white/10">
                  <div className="text-gray-400 mb-2">
                    <LuZap className="w-12 h-12 mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-200 mb-1">
                    No exercises added yet
                  </h3>
                  <p className="text-gray-400 mb-4">
                    Add your first exercise to get started with this session.
                  </p>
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
                <>
                  {/* Drop target at the top */}
                  <DropTarget
                    index={0}
                    draggedIndex={draggedIndex}
                    dropTargetIndex={dropTargetIndex}
                    setDropTargetIndex={setDropTargetIndex}
                    onReorder={handleReorder}
                  />

                  {exerciseSets.map((exerciseSet: any, index: number) => (
                    <div key={exerciseSet.id}>
                      <ExerciseSetCard
                        exerciseSet={exerciseSet}
                        index={index}
                        sessionId={session.id}
                        allExercises={allExercises}
                        draggedIndex={draggedIndex}
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                        onReorder={handleReorder}
                        actionData={actionData}
                        isSubmitting={isSubmitting}
                        onFormSubmit={handleFormSubmit}
                      />
                      {/* Drop target after each exercise */}
                      <DropTarget
                        index={index + 1}
                        draggedIndex={draggedIndex}
                        dropTargetIndex={dropTargetIndex}
                        setDropTargetIndex={setDropTargetIndex}
                        onReorder={handleReorder}
                      />
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function ExerciseSetCard({
  exerciseSet,
  index,
  sessionId,
  allExercises,
  draggedIndex,
  onDragStart,
  onDragEnd,
  onReorder,
  actionData,
  isSubmitting,
  onFormSubmit,
}: {
  exerciseSet: any;
  index: number;
  sessionId: number;
  allExercises: any[];
  draggedIndex: number | null;
  onDragStart: (index: number) => void;
  onDragEnd: () => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  actionData: any;
  isSubmitting: boolean;
  onFormSubmit: (formData: FormData) => Promise<void>;
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", index.toString());
    onDragStart(index);
  };

  // Reset editing state after successful submission
  useEffect(() => {
    if (actionData?.success) {
      setIsEditing(false);
      setShowDeleteConfirm(false);
    }
  }, [actionData?.success]);

  if (isEditing) {
    return (
      <div className="border-t border-white/10">
        {/* Show the original exercise card */}
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-gray-200">
                    {exerciseSet.exercise_name}
                  </h3>
                  <p className="text-sm text-gray-400">
                    {exerciseSet.category}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Animated edit form below */}
        <div
          className="overflow-hidden bg-white/5 transition-all duration-300 ease-out max-h-96 opacity-100"
          style={{
            animation: "slideDown 0.3s ease-out",
          }}
        >
          <div className="p-4">
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              onFormSubmit(formData);
            }} className="space-y-4">
              <input type="hidden" name="intent" value="edit_exercise" />
              <input type="hidden" name="set_id" value={exerciseSet.id} />

              <div className="flex items-center gap-3 mb-4">
                <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
                  {index + 1}
                </span>
                <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                  Edit Exercise
                </h3>
              </div>

              <div className="ml-11 space-y-4">
                {/* Exercise Selection */}
                <div>
                  <label
                    htmlFor="exercise_id"
                    className="block text-sm font-medium text-gray-200 mb-1"
                  >
                    Exercise *
                  </label>
                  <select
                    id="exercise_id"
                    name="exercise_id"
                    defaultValue={exerciseSet.exercise_id}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                  >
                    <option value="" className="bg-gray-800">
                      Select an exercise
                    </option>
                    {allExercises.map((exercise) => (
                      <option
                        key={exercise.id}
                        value={exercise.id}
                        className="bg-gray-800"
                      >
                        {exercise.name} ({exercise.category})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Set Order */}
                <div>
                  <label
                    htmlFor="set_order"
                    className="block text-sm font-medium text-gray-200 mb-1"
                  >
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
                    <label
                      htmlFor="target_reps"
                      className="block text-sm font-medium text-gray-200 mb-1"
                    >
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
                    <label
                      htmlFor="target_duration_seconds"
                      className="block text-sm font-medium text-gray-200 mb-1"
                    >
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
                    <label
                      htmlFor="target_rest_seconds"
                      className="block text-sm font-medium text-gray-200 mb-1"
                    >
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
                    <p className="text-red-200 text-sm">
                      {actionData.errors.form}
                    </p>
                  </div>
                )}

                {/* Form Actions */}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
                  >
                    {isSubmitting ? "Saving..." : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="text-gray-300 px-4 py-2 font-medium text-sm hover:text-white hover:underline transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-4 group border-t border-white/10 ${draggedIndex === index ? "opacity-50" : ""}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 flex-1">
          <div className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition-all cursor-grab active:cursor-grabbing">
            <LuGripVertical className="w-4 h-4 text-gray-400" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold text-gray-200">
                  {exerciseSet.exercise_name}
                </h3>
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
                    <span className="ml-1 font-medium text-gray-200">
                      {exerciseSet.target_reps}
                    </span>
                  </div>
                )}
                {exerciseSet.target_duration_seconds && (
                  <div>
                    <span className="text-gray-400">Duration:</span>
                    <span className="ml-1 font-medium text-gray-200">
                      {exerciseSet.target_duration_seconds}s
                    </span>
                  </div>
                )}
                {exerciseSet.target_rest_seconds && (
                  <div>
                    <span className="text-gray-400">Rest:</span>
                    <span className="ml-1 font-medium text-gray-200">
                      {exerciseSet.target_rest_seconds}s
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-gray-400">Status:</span>
                  <span
                    className={`ml-1 font-medium ${exerciseSet.completed ? "text-green-300" : "text-gray-300"}`}
                  >
                    {exerciseSet.completed ? "Complete" : "Pending"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="ml-3 flex items-center gap-1">
          {!exerciseSet.completed && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              onFormSubmit(formData);
            }} className="inline">
              <input type="hidden" name="intent" value="complete_exercise" />
              <input type="hidden" name="set_id" value={exerciseSet.id} />
              <button
                type="submit"
                className="p-2 hover:bg-green-500/20 rounded-lg transition-colors text-green-400 hover:text-green-300"
                aria-label="Mark as complete"
              >
                <LuCheck className="w-4 h-4" />
              </button>
            </form>
          )}
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 hover:bg-indigo-500/20 rounded-lg transition-colors text-indigo-400 hover:text-indigo-300"
            aria-label="Edit exercise"
          >
            <LuPencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
            aria-label="Delete exercise"
          >
            <LuTrash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card-light rounded-lg p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-2">
              Delete Exercise
            </h3>
            <p className="text-gray-300 mb-4">
              Are you sure you want to remove "{exerciseSet.exercise_name}" from
              this session? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 bg-white/10 text-gray-300 border border-white/20 rounded-lg hover:bg-white/20 hover:text-white transition-all"
              >
                Cancel
              </button>
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                onFormSubmit(formData);
                setShowDeleteConfirm(false);
              }} className="flex-1">
                <input type="hidden" name="intent" value="delete_exercise" />
                <input type="hidden" name="set_id" value={exerciseSet.id} />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-lg hover:from-red-500 hover:to-red-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
                >
                  {isSubmitting ? "Deleting..." : "Delete"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DropTarget({
  index,
  draggedIndex,
  dropTargetIndex,
  setDropTargetIndex,
  onReorder,
}: {
  index: number;
  draggedIndex: number | null;
  dropTargetIndex: number | null;
  setDropTargetIndex: (index: number | null) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedIndex !== null) {
      setDropTargetIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDropTargetIndex(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDropTargetIndex(null);
    if (draggedIndex !== null) {
      const targetIndex = index > draggedIndex ? index - 1 : index;
      onReorder(draggedIndex, targetIndex);
    }
  };

  if (draggedIndex === null) return null;

  return (
    <div
      className={`h-2 transition-all ${
        dropTargetIndex === index
          ? "bg-indigo-500 mx-4 rounded-full"
          : "bg-transparent"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    />
  );
}
