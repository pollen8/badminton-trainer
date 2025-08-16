import type { Route } from "./+types/plans.$id.edit";
import { planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { FormContainer, InputGroup, Input, Textarea, FormError, SubmitButton, DatePicker, InfoCard, ButtonGroup } from "~/components/form";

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
  const weekStartDate = formData.get("week_start_date") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!name?.trim()) {
    errors.name = "Plan name is required";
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
    // Verify plan exists
    const existingPlan = planQueries.getById(planId);
    if (!existingPlan) {
      throw new Response("Plan not found", { status: 404 });
    }

    // Update the plan
    planQueries.update(planId, {
      name: name.trim(),
      description: description?.trim() || undefined,
      week_start_date: weekStartDate,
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

  // Format date for input field
  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const getPlanStatus = (startDate: string) => {
    const now = new Date();
    const weekStart = new Date(startDate);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    if (now >= weekStart && now <= weekEnd) return 'current';
    if (weekStart > now) return 'upcoming';
    return 'past';
  };

  const status = getPlanStatus(plan.week_start_date);
  const statusLabels = {
    current: 'Current Week',
    upcoming: 'Upcoming',
    past: 'Past'
  };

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

            <InfoCard title="Plan Status">
              <p className="text-sm">
                This plan is: <span className="font-medium">{statusLabels[status as keyof typeof statusLabels]}</span>
              </p>
              {status === 'past' && (
                <p className="text-xs mt-1 opacity-80">
                  Note: This plan has already passed. Changes will not affect completed sessions.
                </p>
              )}
            </InfoCard>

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
              label="Week Start Date" 
              name="week_start_date" 
              required 
              error={actionData?.errors?.week_start_date}
              helpText="Must be a Monday. The plan week will run Monday to Sunday."
            >
              <DatePicker
                id="week_start_date"
                name="week_start_date"
                defaultValue={formatDateForInput(plan.week_start_date)}
                error={actionData?.errors?.week_start_date}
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
                placeholder="Describe your plan plan goals and structure..."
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