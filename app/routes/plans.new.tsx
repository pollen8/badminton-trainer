import type { Route } from "./+types/plans.new";
import { planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import {
  FormContainer,
  InputGroup,
  Input,
  Textarea,
  FormError,
  SubmitButton,
  InfoCard,
  Checkbox,
} from "~/components/form";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Plan - Exercise Tracker" },
    { name: "description", content: "Create a new plan plan" },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const published = formData.get("published") === "on";
  console.log("published", published);
  // Validation
  const errors: Record<string, string> = {};

  if (!name?.trim()) {
    errors.name = "Plan name is required";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    planQueries.create({
      name: name.trim(),
      description: description?.trim() || undefined,
      published,
    });

    return redirect("/plans");
  } catch (error) {
    console.error("Failed to create plan:", error);
    return {
      errors: {
        form: "Failed to create plan. Please try again.",
      },
    };
  }
}

export default function NewPlan() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a
            href="/plans"
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to plans"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
            New Plan
          </h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <Form method="post" className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            <InputGroup
              label="Plan Name"
              name="name"
              required
              error={actionData?.errors?.name}
            >
              <Input
                type="text"
                id="name"
                name="name"
                placeholder="e.g., Badminton Training Week 1"
                error={actionData?.errors?.name}
              />
            </InputGroup>

            <InputGroup
              label="Description"
              name="description"
              helpText="Optional: Add details about the focus, intensity, or specific goals for this week."
            >
              <Textarea
                id="description"
                name="description"
                rows={4}
                placeholder="Describe your plan goals and structure..."
              />
            </InputGroup>

            <InputGroup label="Published" name="published">
              <Checkbox
                id="published"
                name="published"
                label="Make this plan available to users"
                helpText="Published plans can be selected by users for their workout tracking"
              />
            </InputGroup>

            <InfoCard title="Plan Structure">
              <p className="text-sm leading-relaxed">
                Based on your badminton plan, consider creating sessions for:
              </p>
              <ul className="text-sm mt-2 space-y-1 list-disc list-inside">
                <li>Explosive Power & Agility (2 sessions per week)</li>
                <li>Core Strength & Stability (1 session per week)</li>
                <li>Active Recovery / Flexibility (2-3 sessions per week)</li>
                <li>Rest Day (1 day per week)</li>
              </ul>
              <p className="text-xs mt-2 opacity-80">
                After creating this plan, you'll be able to add individual
                sessions and exercise sets.
              </p>
            </InfoCard>

            <div className="pt-4">
              <SubmitButton
                isSubmitting={isSubmitting}
                loadingText="Creating Plan..."
              >
                Create Plan
              </SubmitButton>
            </div>
          </Form>
        </FormContainer>
      </main>
    </div>
  );
}
