import type { Route } from "./+types/plans.new";
import { planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { FormContainer, InputGroup, Input, Textarea, FormError, SubmitButton, DatePicker, InfoCard } from "~/components/form";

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
    planQueries.create({
      name: name.trim(),
      description: description?.trim() || undefined,
      week_start_date: weekStartDate,
    });

    return redirect("/plans");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to create plan. Please try again." 
      } 
    };
  }
}

export default function NewPlan() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Get next Monday as default date
  const getNextMonday = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek; // If Sunday, next Monday is 1 day away
    const nextMonday = new Date(today);
    nextMonday.setDate(today.getDate() + daysUntilMonday);
    return nextMonday.toISOString().split('T')[0];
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
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">New Plan</h1>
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
                defaultValue={getNextMonday()}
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
                placeholder="Describe your plan goals and structure..."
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
                After creating this plan, you'll be able to add individual sessions and exercise sets.
              </p>
            </InfoCard>

            <div className="pt-4">
              <SubmitButton isSubmitting={isSubmitting} loadingText="Creating Plan...">
                Create Plan
              </SubmitButton>
            </div>

            <InfoCard title="Next Steps" variant="info">
              <p className="text-sm leading-relaxed">
                After creating your plan, you can:
              </p>
              <ol className="text-sm mt-2 space-y-1 list-decimal list-inside">
                <li>Add individual plan sessions for each day</li>
                <li>Create exercise sets within each session</li>
                <li>Track your performance as you complete plans</li>
              </ol>
            </InfoCard>
          </Form>
        </FormContainer>
      </main>
    </div>
  );
}