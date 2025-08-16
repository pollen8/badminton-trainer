import type { Route } from "./+types/plans.$id";
import { planQueries, sessionQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation, useFetcher } from "react-router";
import { useState, useEffect } from "react";
import { LuChevronLeft, LuPlus, LuClock, LuPencil, LuTrash2 } from "react-icons/lu";
import { FormContainer, InputGroup, Input, FormError, SubmitButton } from "~/components/form";
import { StatusBadge, ConfirmDialog, EmptyState } from "~/components/list";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Plan Details - Exercise Tracker` },
    { name: "description", content: "View plan details and sessions" },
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

  const sessions = sessionQueries.getByPlanId(planId);
  
  return { plan, sessions };
}

export async function action({ request, params }: Route.ActionArgs) {
  const planId = parseInt(params.id);
  const formData = await request.formData();
  const intent = formData.get("intent") as string;

  if (intent === "add_session") {
    const name = formData.get("name") as string;

    // Validation
    const errors: Record<string, string> = {};
    if (!name?.trim()) {
      errors.name = "Session name is required";
    }

    if (Object.keys(errors).length > 0) {
      return { errors };
    }

    try {
      sessionQueries.create({
        plan_id: planId,
        name: name.trim(),
      });

      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to add session. Please try again." } };
    }
  }

  if (intent === "edit_session") {
    const sessionId = formData.get("session_id") as string;
    const name = formData.get("name") as string;

    // Validation
    const errors: Record<string, string> = {};
    if (!name?.trim()) {
      errors.name = "Session name is required";
    }

    if (Object.keys(errors).length > 0) {
      return { errors };
    }

    try {
      sessionQueries.update(parseInt(sessionId), {
        plan_id: planId,
        name: name.trim(),
      });

      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to update session. Please try again." } };
    }
  }

  if (intent === "delete_session") {
    const sessionId = formData.get("session_id") as string;
    try {
      sessionQueries.softDelete(parseInt(sessionId));
      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to delete session. Please try again." } };
    }
  }


  return { error: "Invalid action" };
}

export default function PlanDetails({ loaderData }: Route.ComponentProps) {
  const { plan, sessions } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const [showAddForm, setShowAddForm] = useState(false);


  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Reset form after successful submission
  useEffect(() => {
    if (actionData?.success && navigation.state !== "submitting") {
      setShowAddForm(false);
    }
  }, [actionData?.success, navigation.state]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <a 
                href="/plans" 
                className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
                aria-label="Back to plans"
              >
                <LuChevronLeft className="w-5 h-5" />
              </a>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">{plan.name}</h1>
                <p className="text-sm text-gray-300">Created {formatDate(plan.created_at)}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={`/plans/${plan.id}/edit`}
                className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl"
              >
                Edit Plan
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Plan Info */}
      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-4">
          {plan.description && (
            <div className="mb-3">
              <p className="text-gray-300">{plan.description}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <StatusBadge variant={plan.published ? "success" : "neutral"}>
              {plan.published ? "Published" : "Draft"}
            </StatusBadge>
            <StatusBadge variant="info">
              {sessions.length} session{sessions.length !== 1 ? 's' : ''}
            </StatusBadge>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {/* Sessions Section */}
          <div className="glass-card-light rounded-lg shadow-xl">
            <div className="p-4 border-b border-white/20">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Sessions</h2>
                {!showAddForm && (
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    <LuPlus className="w-4 h-4" />
                    Add Session
                  </button>
                )}
              </div>
            </div>


            {/* Session List */}
            <div className="divide-y divide-white/10">
              {sessions.length === 0 ? (
                <>
                  {!showAddForm && (
                    <EmptyState
                      icon={
                        <LuClock className="w-16 h-16 mx-auto" />
                      }
                      title="No sessions added yet"
                      message="Add your first session to get started with this plan."
                      action={{ label: "Add Session", onClick: () => setShowAddForm(true) }}
                    />
                  )}
                  {showAddForm && (
                    <div className="p-4 bg-white/5 border-t border-white/10">
                      <FormContainer>
                        <Form method="post" className="space-y-4">
                          <input type="hidden" name="intent" value="add_session" />
                          
                          <FormError error={actionData?.errors?.form} />

                          <InputGroup label="Session Name" name="name" required error={actionData?.errors?.name}>
                            <Input
                              type="text"
                              id="name"
                              name="name"
                              placeholder="e.g., Monday Workout"
                              error={actionData?.errors?.name}
                            />
                          </InputGroup>

                          <div className="flex gap-2">
                            <SubmitButton
                              isSubmitting={navigation.state === "submitting"}
                              loadingText="Adding..."
                            >
                              Add Session
                            </SubmitButton>
                            <button
                              type="button"
                              onClick={() => setShowAddForm(false)}
                              className="bg-white/10 text-gray-300 px-4 py-2 rounded-lg font-medium text-sm hover:bg-white/20 hover:text-white transition-all border border-white/20"
                            >
                              Cancel
                            </button>
                          </div>
                        </Form>
                      </FormContainer>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {sessions.map((session: any, index: number) => (
                    <PlanSessionCard 
                      key={session.id} 
                      session={session} 
                      index={index}
                      planId={plan.id}
                    />
                  ))}
                  {showAddForm && (
                    <div className="p-4 bg-white/5 border-t border-white/10">
                      <FormContainer>
                        <Form method="post" className="space-y-4">
                          <input type="hidden" name="intent" value="add_session" />
                          
                          <FormError error={actionData?.errors?.form} />

                          <InputGroup label="Session Name" name="name" required error={actionData?.errors?.name}>
                            <Input
                              type="text"
                              id="name"
                              name="name"
                              placeholder="e.g., Monday Workout"
                              error={actionData?.errors?.name}
                            />
                          </InputGroup>

                          <div className="flex gap-2">
                            <SubmitButton
                              isSubmitting={navigation.state === "submitting"}
                              loadingText="Adding..."
                            >
                              Add Session
                            </SubmitButton>
                            <button
                              type="button"
                              onClick={() => setShowAddForm(false)}
                              className="bg-white/10 text-gray-300 px-4 py-2 rounded-lg font-medium text-sm hover:bg-white/20 hover:text-white transition-all border border-white/20"
                            >
                              Cancel
                            </button>
                          </div>
                        </Form>
                      </FormContainer>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function PlanSessionCard({ session, index, planId }: { session: any; index: number; planId: number }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const navigation = useNavigation();
  const actionData = useActionData<typeof action>();
  const fetcher = useFetcher();

  // Reset editing state after successful submission
  useEffect(() => {
    if (actionData?.success && navigation.state !== "submitting") {
      setIsEditing(false);
      setShowDeleteConfirm(false);
    }
  }, [actionData?.success, navigation.state]);


  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };


  if (isEditing) {
    return (
      <div className="border-t border-white/10">
        {/* Show the original session card */}
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
                  {index + 1}
                </span>
                <div>
                  <a 
                    href={`/workout-sessions/${session.id}`}
                    className="font-semibold text-gray-200 hover:text-indigo-300 transition-colors"
                  >
                    {session.name}
                  </a>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-gray-400">
                      Created {formatDate(session.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Animated edit form below */}
        <div 
          className="overflow-hidden bg-white/5 transition-all duration-300 ease-out max-h-96 opacity-100"
          style={{
            animation: 'slideDown 0.3s ease-out'
          }}
        >
          <div className="p-4">
            <FormContainer>
              <Form method="post" className="space-y-4">
            <input type="hidden" name="intent" value="edit_session" />
            <input type="hidden" name="session_id" value={session.id} />
            
            <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-4">Edit Session #{index + 1}</h3>
            
            <FormError error={actionData?.errors?.form} />

            <InputGroup label="Session Name" name="name" required error={actionData?.errors?.name}>
              <Input
                type="text"
                id="name"
                name="name"
                defaultValue={session.name}
                placeholder="e.g., Monday Workout"
                error={actionData?.errors?.name}
              />
            </InputGroup>

            <div className="flex gap-2">
              <SubmitButton
                isSubmitting={navigation.state === "submitting"}
                loadingText="Saving..."
              >
                Save
              </SubmitButton>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-gray-300 px-4 py-2 font-medium text-sm hover:text-white hover:underline transition-colors"
              >
                Cancel
              </button>
            </div>
          </Form>
            </FormContainer>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
              {index + 1}
            </span>
            <div>
              <a 
                href={`/workout-sessions/${session.id}`}
                className="font-semibold text-gray-200 hover:text-indigo-300 transition-colors"
              >
                {session.name}
              </a>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-gray-400">
                  Created {formatDate(session.created_at)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="ml-3 flex items-center gap-1">
          <a
            href={`/workout-sessions/${session.id}`}
            className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-3 py-1 rounded-lg font-medium text-xs hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl"
          >
            View
          </a>
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 hover:bg-indigo-500/20 rounded-lg transition-colors text-indigo-400 hover:text-indigo-300"
            aria-label="Edit session"
          >
            <LuPencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
            aria-label="Delete session"
          >
            <LuTrash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Session"
        message={`Are you sure you want to remove "${session.name}" from this plan? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={() => {
          fetcher.submit(
            { intent: "delete_session", session_id: session.id.toString() },
            { method: "post" }
          );
          setShowDeleteConfirm(false);
        }}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={fetcher.state === "submitting"}
      />
    </div>
  );
}