import type { Route } from "./+types/exercises.new";
import { exerciseQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { FormContainer, InputGroup, Input, Select, Option, Textarea, FormError, SubmitButton } from "~/components/form";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Exercise - Exercise Tracker" },
    { name: "description", content: "Create a new exercise for your workout library" },
  ];
}

export async function action({ request }: Route.ActionArgs) {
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
    exerciseQueries.create({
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
        form: "Failed to create exercise. Please try again." 
      } 
    };
  }
}

export default function NewExercise() {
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
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">New Exercise</h1>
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
                placeholder="e.g., Squat Jumps"
                error={actionData?.errors?.name}
              />
            </InputGroup>

            <InputGroup label="Category" name="category" required error={actionData?.errors?.category}>
              <Select id="category" name="category" error={actionData?.errors?.category}>
                <Option value="">Select a category</Option>
                {categories.map(cat => (
                  <Option key={cat.value} value={cat.value}>{cat.label}</Option>
                ))}
              </Select>
            </InputGroup>

              {/* Target Muscles */}
              <div>
                <label htmlFor="target_muscles" className="block text-sm font-medium text-gray-200 mb-2">
                  Target Muscles
                </label>
                <input
                  type="text"
                  id="target_muscles"
                  name="target_muscles"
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
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all resize-y"
                  placeholder="Describe how to perform this exercise..."
                />
              </div>

            <InputGroup label="Form Tips" name="form_tips">
              <Textarea
                id="form_tips"
                name="form_tips"
                rows={3}
                placeholder="Important tips for proper form and safety..."
              />
            </InputGroup>

            <div className="pt-4">
              <SubmitButton isSubmitting={isSubmitting} loadingText="Creating Exercise...">
                Create Exercise
              </SubmitButton>
            </div>
          </Form>
        </FormContainer>
      </main>
    </div>
  );
}