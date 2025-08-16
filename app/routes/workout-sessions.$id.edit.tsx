import type { Route } from "./+types/workout-sessions.$id.edit";
import { sessionQueries, planQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { LuChevronLeft } from "react-icons/lu";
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


  const planId = formData.get("plan_id") as string;
  const name = formData.get("name") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!planId?.trim()) {
    errors.plan_id = "Workout plan is required";
  }
  
  if (!name?.trim()) {
    errors.name = "Session name is required";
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

    // Update the session
    sessionQueries.update(sessionId, {
      plan_id: parseInt(planId),
      name: name.trim(),
    });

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
            <LuChevronLeft className="w-5 h-5" />
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Workout Session</h1>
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
                defaultValue={session.plan_id}
                error={actionData?.errors?.plan_id}
              >
                <Option value="">Select a workout plan</Option>
                {workouts.map((workout: any) => (
                  <Option key={workout.id} value={workout.id}>
                    {workout.name}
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