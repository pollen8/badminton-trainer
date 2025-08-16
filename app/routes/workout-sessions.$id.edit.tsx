import type { Route } from "./+types/workout-sessions.$id.edit";
import { sessionQueries, planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { FormContainer, InputGroup, Input, Select, Option, FormError, SubmitButton, DatePicker, InfoCard, ButtonGroup } from "~/components/form";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Edit Workout Session - Exercise Tracker` },
    { name: "description", content: "Edit workout session details" },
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

  const workouts = planQueries.getAll();
  return { session, workouts };
}

export async function action({ request, params }: Route.ActionArgs) {
  const sessionId = parseInt(params.id);
  if (isNaN(sessionId)) {
    throw new Response("Invalid session ID", { status: 400 });
  }

  const formData = await request.formData();
  const intent = formData.get("intent");

  // Handle completion toggle
  if (intent === "toggle_complete") {
    try {
      const session = sessionQueries.getById(sessionId);
      if (!session) {
        throw new Response("Session not found", { status: 404 });
      }
      
      if (session.completed_at) {
        sessionQueries.uncomplete(sessionId);
      } else {
        sessionQueries.complete(sessionId);
      }
      
      return { success: true, message: session.completed_at ? "Session marked as incomplete" : "Session marked as complete" };
    } catch (error) {
      return { errors: { form: "Failed to update completion status. Please try again." } };
    }
  }

  const planId = formData.get("plan_id") as string;
  const name = formData.get("name") as string;
  const scheduledDate = formData.get("scheduled_date") as string;
  const completed = formData.get("completed") === "on";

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

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    // Verify session exists
    const existingSession = sessionQueries.getById(sessionId);
    if (!existingSession) {
      throw new Response("Workout session not found", { status: 404 });
    }

    // Get current session to check completion status
    const currentSession = sessionQueries.getById(sessionId);
    
    // Update the session
    sessionQueries.update(sessionId, {
      plan_id: parseInt(planId),
      name: name.trim(),
      scheduled_date: scheduledDate,
    });

    // Handle completion status change
    if (completed && !currentSession.completed_at) {
      sessionQueries.complete(sessionId);
    } else if (!completed && currentSession.completed_at) {
      sessionQueries.uncomplete(sessionId);
    }

    return redirect("/workout-sessions");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to update workout session. Please try again." 
      } 
    };
  }
}

export default function EditWorkoutSession({ loaderData }: Route.ComponentProps) {
  const { session, workouts } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  // Format date for input field
  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const getSessionStatus = (session: any) => {
    if (session.completed_at) return 'completed';
    
    const today = new Date();
    const sessionDate = new Date(session.scheduled_date);
    
    if (sessionDate.toDateString() === today.toDateString()) return 'today';
    if (sessionDate > today) return 'upcoming';
    return 'overdue';
  };

  const status = getSessionStatus(session);
  const statusLabels = {
    completed: 'Completed',
    today: 'Today',
    upcoming: 'Upcoming',
    overdue: 'Overdue'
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
      <header className="glass-card-light border-b border-white/20">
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
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Workout Session</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <Form method="post" className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            <InfoCard title="Session Status" variant="info">
              <p className="text-indigo-200 text-sm">
                This session is: <span className="font-medium">{statusLabels[status as keyof typeof statusLabels]}</span>
              </p>
              {session.completed_at && (
                <p className="text-indigo-300 text-xs mt-1">
                  Completed on: {new Date(session.completed_at).toLocaleDateString()}
                </p>
              )}
            </InfoCard>

            <InputGroup label="Workout Plan *" error={actionData?.errors?.plan_id}>
              <Select
                name="plan_id"
                defaultValue={session.plan_id}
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
                defaultValue={session.name}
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
                defaultValue={formatDateForInput(session.scheduled_date)}
                error={actionData?.errors?.scheduled_date}
              />
              {status === 'completed' && (
                <p className="mt-1 text-sm text-yellow-300">
                  Note: This session has been completed. Changing the date won't affect completion status.
                </p>
              )}
            </InputGroup>

            <InfoCard>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="completed"
                  name="completed"
                  defaultChecked={!!session.completed_at}
                  className="w-5 h-5 text-green-600 border-2 border-white/30 rounded focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-transparent"
                />
                <label htmlFor="completed" className="ml-3 text-sm font-medium text-gray-200">
                  Mark session as completed
                </label>
              </div>
              <p className="mt-2 text-sm text-gray-300 ml-8">
                {session.completed_at 
                  ? `Currently completed on ${new Date(session.completed_at).toLocaleDateString()}. Uncheck to mark as incomplete.`
                  : "Check this box when you've finished this workout session."
                }
              </p>
            </InfoCard>

            <InfoCard title="Session Information">
              <div className="text-sm text-gray-300 space-y-1">
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span>{new Date(session.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Workout Plan:</span>
                  <span className="font-medium">{session.plan_name}</span>
                </div>
              </div>
            </InfoCard>

            <SubmitButton
              isSubmitting={isSubmitting}
              submittingText="Updating Session..."
            >
              Update Session
            </SubmitButton>
          </Form>
        </FormContainer>
      </main>
    </div>
  );
}