import type { Route } from "./+types/plans.$id.edit";
import { planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { FormContainer, InputGroup, Input, Textarea, FormError, SubmitButton, InfoCard, ButtonGroup, Checkbox } from "~/components/form";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Edit Plan - Exercise Tracker` },
    { name: "description", content: "Edit plan plan details" },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  const planId = parseInt(params.id);
  if (isNaN(planId)) {
    throw new Response("Invalid plan ID", { status: 400 });
  }

  const plan = planQueries.getById(planId);
  if (!plan) {
    throw new Response("Plan not found", { status: 404 });
  }

  return { plan };
}

export async function action({ request, params }: Route.ActionArgs) {
  const planId = parseInt(params.id);
  if (isNaN(planId)) {
    throw new Response("Invalid plan ID", { status: 400 });
  }

  const formData = await request.formData();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const published = formData.get("published") === "on";

  // Validation
  const errors: Record<string, string> = {};
  
  if (!name?.trim()) {
    errors.name = "Plan name is required";
  }
  

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    // Verify plan exists
    const existingPlan = planQueries.getById(planId);
    if (!existingPlan) {
      throw new Response("Plan not found", { status: 404 });
    }

    // Update the plan
    planQueries.update(planId, {
      name: name.trim(),
      description: description?.trim() || undefined,
      published,
    });

    return redirect("/plans");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to update plan. Please try again." 
      } 
    };
  }
}

export default function EditPlan({ loaderData }: Route.ComponentProps) {
  const { plan } = loaderData;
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
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Plan</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <Form method="post" className="space-y-6">
            <FormError error={actionData?.errors?.form} />


            <InputGroup label="Plan Name" name="name" required error={actionData?.errors?.name}>
              <Input
                type="text"
                id="name"
                name="name"
                defaultValue={plan.name}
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
                defaultValue={plan.description || ""}
                placeholder="Describe your plan goals and structure..."
              />
            </InputGroup>

            <InputGroup label="Published" name="published">
              <Checkbox
                id="published"
                name="published"
                label="Make this plan available to users"
                helpText="Published plans can be selected by users for their workout tracking"
                defaultChecked={plan.published}
              />
            </InputGroup>

            <InfoCard title="Plan Information">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span>{new Date(plan.created_at).toLocaleDateString()}</span>
                </div>
                {plan.updated_at !== plan.created_at && (
                  <div className="flex justify-between">
                    <span>Last Updated:</span>
                    <span>{new Date(plan.updated_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </InfoCard>

            <div className="pt-4">
              <SubmitButton isSubmitting={isSubmitting} loadingText="Updating Plan...">
                Update Plan
              </SubmitButton>
            </div>

            <InfoCard title="Manage Sessions">
              <ButtonGroup>
                <a
                  href={`/workout-sessions?plan_id=${plan.id}`}
                  className="flex-1 text-center bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg"
                >
                  View Sessions
                </a>
                <a
                  href={`/workout-sessions/new?plan_id=${plan.id}`}
                  className="flex-1 text-center bg-gradient-to-r from-green-600 to-green-700 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-green-500 hover:to-green-600 transition-all shadow-lg"
                >
                  Add Session
                </a>
              </ButtonGroup>
            </InfoCard>
          </Form>
        </FormContainer>
      </main>
    </div>
  );
}