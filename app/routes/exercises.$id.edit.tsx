import type { Route } from "./+types/exercises.$id.edit";
import { exerciseQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Edit Exercise - Exercise Tracker` },
    { name: "description", content: "Edit exercise details" },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  const exerciseId = parseInt(params.id);
  if (isNaN(exerciseId)) {
    throw new Response("Invalid exercise ID", { status: 400 });
  }

  const exercise = exerciseQueries.getById(exerciseId);
  if (!exercise) {
    throw new Response("Exercise not found", { status: 404 });
  }

  return { exercise };
}

export async function action({ request, params }: Route.ActionArgs) {
  const exerciseId = parseInt(params.id);
  if (isNaN(exerciseId)) {
    throw new Response("Invalid exercise ID", { status: 400 });
  }

  const formData = await request.formData();
  const name = formData.get("name") as string;
  const category = formData.get("category") as string;
  const instructions = formData.get("instructions") as string;
  const formTips = formData.get("form_tips") as string;
  const targetMuscles = formData.get("target_muscles") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!name?.trim()) {
    errors.name = "Exercise name is required";
  }
  
  if (!category?.trim()) {
    errors.category = "Category is required";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    // Verify exercise exists
    const existingExercise = exerciseQueries.getById(exerciseId);
    if (!existingExercise) {
      throw new Response("Exercise not found", { status: 404 });
    }

    // Update the exercise
    exerciseQueries.update(exerciseId, {
      name: name.trim(),
      category: category.trim(),
      instructions: instructions?.trim() || undefined,
      form_tips: formTips?.trim() || undefined,
      target_muscles: targetMuscles?.trim() || undefined,
    });

    return redirect("/exercises");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to update exercise. Please try again." 
      } 
    };
  }
}

export default function EditExercise({ loaderData }: Route.ComponentProps) {
  const { exercise } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const categories = [
    { value: "explosive_power", label: "Explosive Power" },
    { value: "core_strength", label: "Core Strength" },
    { value: "recovery", label: "Recovery" },
    { value: "cardio", label: "Cardio" },
    { value: "strength", label: "Strength" },
    { value: "flexibility", label: "Flexibility" },
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a 
            href="/exercises" 
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to exercises"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Exercise</h1>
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

              {/* Exercise Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-2">
                  Exercise Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  defaultValue={exercise.name}
                  className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                    actionData?.errors?.name ? 'border-red-400/50' : 'border-white/20'
                  }`}
                  placeholder="e.g., Squat Jumps"
                  aria-invalid={actionData?.errors?.name ? 'true' : 'false'}
                  aria-describedby={actionData?.errors?.name ? 'name-error' : undefined}
                />
                {actionData?.errors?.name && (
                  <p id="name-error" className="mt-1 text-sm text-red-300">{actionData.errors.name}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-200 mb-2">
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  defaultValue={exercise.category}
                  className={`w-full px-4 py-3 bg-white/10 border rounded-lg text-base text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                    actionData?.errors?.category ? 'border-red-400/50' : 'border-white/20'
                  }`}
                  aria-invalid={actionData?.errors?.category ? 'true' : 'false'}
                  aria-describedby={actionData?.errors?.category ? 'category-error' : undefined}
                >
                  <option value="" className="bg-gray-800">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value} className="bg-gray-800">{cat.label}</option>
                  ))}
                </select>
                {actionData?.errors?.category && (
                  <p id="category-error" className="mt-1 text-sm text-red-300">{actionData.errors.category}</p>
                )}
              </div>

              {/* Target Muscles */}
              <div>
                <label htmlFor="target_muscles" className="block text-sm font-medium text-gray-200 mb-2">
                  Target Muscles
                </label>
                <input
                  type="text"
                  id="target_muscles"
                  name="target_muscles"
                  defaultValue={exercise.target_muscles || ""}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                  placeholder="e.g., Quadriceps, Glutes, Calves"
                />
                <p className="mt-1 text-sm text-gray-400">Separate multiple muscles with commas</p>
              </div>

              {/* Instructions */}
              <div>
                <label htmlFor="instructions" className="block text-sm font-medium text-gray-200 mb-2">
                  Instructions
                </label>
                <textarea
                  id="instructions"
                  name="instructions"
                  rows={4}
                  defaultValue={exercise.instructions || ""}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all resize-y"
                  placeholder="Describe how to perform this exercise..."
                />
              </div>

              {/* Form Tips */}
              <div>
                <label htmlFor="form_tips" className="block text-sm font-medium text-gray-200 mb-2">
                  Form Tips
                </label>
                <textarea
                  id="form_tips"
                  name="form_tips"
                  rows={3}
                  defaultValue={exercise.form_tips || ""}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all resize-y"
                  placeholder="Important tips for proper form and safety..."
                />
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
                      Updating Exercise...
                    </span>
                  ) : (
                    'Update Exercise'
                  )}
                </button>
              </div>
            </Form>
          </div>
        </div>
      </main>
    </div>
  );
}