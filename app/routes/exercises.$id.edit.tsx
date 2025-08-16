import type { Route } from "./+types/exercises.$id.edit";
import { exerciseQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { FormContainer, InputGroup, Input, Select, Option, Textarea, FormError, SubmitButton } from "~/components/form";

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
        <FormContainer>
          <Form method="post" className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            <InputGroup label="Exercise Name" name="name" required error={actionData?.errors?.name}>
              <Input
                type="text"
                id="name"
                name="name"
                defaultValue={exercise.name}
                placeholder="e.g., Squat Jumps"
                error={actionData?.errors?.name}
              />
            </InputGroup>

            <InputGroup label="Category" name="category" required error={actionData?.errors?.category}>
              <Select id="category" name="category" defaultValue={exercise.category} error={actionData?.errors?.category}>
                <Option value="">Select a category</Option>
                {categories.map(cat => (
                  <Option key={cat.value} value={cat.value}>{cat.label}</Option>
                ))}
              </Select>
            </InputGroup>

            <InputGroup label="Target Muscles" name="target_muscles" helpText="Separate multiple muscles with commas">
              <Input
                type="text"
                id="target_muscles"
                name="target_muscles"
                defaultValue={exercise.target_muscles || ""}
                placeholder="e.g., Quadriceps, Glutes, Calves"
              />
            </InputGroup>

            <InputGroup label="Instructions" name="instructions">
              <Textarea
                id="instructions"
                name="instructions"
                rows={4}
                defaultValue={exercise.instructions || ""}
                placeholder="Describe how to perform this exercise..."
              />
            </InputGroup>

            <InputGroup label="Form Tips" name="form_tips">
              <Textarea
                id="form_tips"
                name="form_tips"
                rows={3}
                defaultValue={exercise.form_tips || ""}
                placeholder="Important tips for proper form and safety..."
              />
            </InputGroup>

            <div className="pt-4">
              <SubmitButton isSubmitting={isSubmitting} loadingText="Updating Exercise...">
                Update Exercise
              </SubmitButton>
            </div>
          </Form>
        </FormContainer>
      </main>
    </div>
  );
}