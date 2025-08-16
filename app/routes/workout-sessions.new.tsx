import type { Route } from "./+types/workout-sessions.new";
import { sessionQueries, planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { FormContainer, InputGroup, Input, Select, Option, FormError, SubmitButton, DatePicker, InfoCard, ButtonGroup } from "~/components/form";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Workout Session - Exercise Tracker" },
    { name: "description", content: "Create a new workout session" },
  ];
}

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const planId = url.searchParams.get("plan_id");
  
  const workouts = planQueries.getAll();
  
  return { workouts, preselectedWorkoutId: planId };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const planId = formData.get("plan_id") as string;
  const name = formData.get("name") as string;
  const scheduledDate = formData.get("scheduled_date") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!planId?.trim()) {
    errors.plan_id = "Workout plan is required";
  }
  
  if (!name?.trim()) {
    errors.name = "Session name is required";
  }
  
  if (!scheduledDate?.trim()) {
    errors.scheduled_date = "Scheduled date is required";
  }

  // Validate date is not in the past (allow today)
  if (scheduledDate) {
    const today = new Date();
    const sessionDate = new Date(scheduledDate);
    today.setHours(0, 0, 0, 0);
    sessionDate.setHours(0, 0, 0, 0);
    
    if (sessionDate < today) {
      errors.scheduled_date = "Session cannot be scheduled in the past";
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    sessionQueries.create({
      plan_id: parseInt(planId),
      name: name.trim(),
      scheduled_date: scheduledDate,
    });

    return redirect("/workout-sessions");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to create workout session. Please try again." 
      } 
    };
  }
}

export default function NewWorkoutSession({ loaderData }: Route.ComponentProps) {
  const { workouts, preselectedWorkoutId } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Get today's date as default
  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  // Common session types for badminton training
  const sessionTypes = [
    "Explosive Power & Agility",
    "Core Strength & Stability", 
    "Active Recovery",
    "Flexibility & Mobility",
    "Badminton Footwork",
    "Custom Session"
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a 
            href="/workout-sessions" 
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to workout sessions"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">New Workout Session</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <Form method="post" className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            <InputGroup label="Workout Plan *" error={actionData?.errors?.plan_id}>
              <Select
                name="plan_id"
                defaultValue={preselectedWorkoutId || ""}
                error={actionData?.errors?.plan_id}
              >
                <Option value="">Select a workout plan</Option>
                {workouts.map((workout: any) => (
                  <Option key={workout.id} value={workout.id}>
                    {workout.name} - {new Date(workout.week_start_date).toLocaleDateString()}
                  </Option>
                ))}
              </Select>
            </InputGroup>

            <InputGroup label="Session Name *" error={actionData?.errors?.name}>
              <Input
                name="name"
                placeholder="e.g., Monday Morning Explosive Power"
                error={actionData?.errors?.name}
              />
              
              {/* Quick Name Options */}
              <div className="mt-2">
                <p className="text-xs text-gray-400 mb-2">Quick options:</p>
                <div className="flex flex-wrap gap-2">
                  {sessionTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        const input = document.querySelector('input[name="name"]') as HTMLInputElement;
                        if (input) input.value = type;
                      }}
                      className="px-3 py-1 bg-white/10 text-gray-300 text-xs rounded-full hover:bg-white/20 hover:text-white transition-all border border-white/20"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </InputGroup>

            <InputGroup label="Scheduled Date *" error={actionData?.errors?.scheduled_date}>
              <DatePicker
                name="scheduled_date"
                defaultValue={getTodayDate()}
                error={actionData?.errors?.scheduled_date}
              />
              <p className="mt-1 text-sm text-gray-400">
                Sessions cannot be scheduled in the past.
              </p>
            </InputGroup>


            <InfoCard title="Session Planning Tips" variant="info">
              <ul className="text-indigo-200 text-sm space-y-1 list-disc list-inside">
                <li>Schedule 3-4 structured sessions per week for optimal results</li>
                <li>Allow rest days between high-intensity sessions</li>
                <li>Plan sessions around your badminton games and tournaments</li>
                <li>Consider morning sessions for consistency and energy</li>
              </ul>
            </InfoCard>

            <SubmitButton
              isSubmitting={isSubmitting}
              submittingText="Creating Session..."
            >
              Create Session
            </SubmitButton>

            <InfoCard title="Next Steps">
              <p className="text-gray-300 text-sm leading-relaxed">
                After creating this session, you can:
              </p>
              <ol className="text-gray-300 text-sm mt-2 space-y-1 list-decimal list-inside">
                <li>Add specific exercises to this session</li>
                <li>Set target reps, duration, and rest times</li>
                <li>Track your performance during the workout</li>
                <li>Mark the session as complete when finished</li>
              </ol>
            </InfoCard>
          </Form>
        </FormContainer>
      </main>
    </div>
  );
}