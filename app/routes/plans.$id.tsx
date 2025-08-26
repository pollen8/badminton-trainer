import { planQueries, sessionQueries } from "~/db/queries";
import { useParams } from "react-router";
import { useState, useEffect } from "react";
import {
  LuChevronLeft,
  LuPlus,
  LuClock,
  LuPencil,
  LuTrash2,
} from "react-icons/lu";
import {
  FormContainer,
  InputGroup,
  Input,
  FormError,
  SubmitButton,
} from "~/components/form";
import { StatusBadge, ConfirmDialog, EmptyState } from "~/components/list";
import { type Session, type Plan } from "~/db/types";

export function meta() {
  return [
    { title: `Plan Details - Exercise Tracker` },
    { name: "description", content: "View plan details and sessions" },
  ];
}

export default function PlanDetails() {
  const params = useParams();
  const [plan, setPlan] = useState<Plan | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionData, setActionData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Load data on mount and when params change
  useEffect(() => {
    const loadData = async () => {
      const planId = parseInt(params.id!);
      if (isNaN(planId)) {
        setLoading(false);
        return;
      }

      try {
        const planData = await planQueries.getById(planId);
        if (!planData) {
          setPlan(null);
          setSessions([]);
        } else {
          setPlan(planData);
          const sessionsData = await sessionQueries.getByPlanId(planId);
          setSessions(sessionsData);
        }
      } catch (error) {
        console.error("Error loading plan data:", error);
        setPlan(null);
        setSessions([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [params.id]);

  const handleFormSubmit = async (formData: FormData) => {
    const planId = parseInt(params.id!);
    const intent = formData.get("intent") as string;

    setIsSubmitting(true);
    setActionData(null);

    try {
      if (intent === "add_session") {
        const name = formData.get("name") as string;

        const errors: Record<string, string> = {};
        if (!name?.trim()) {
          errors.name = "Session name is required";
        }

        if (Object.keys(errors).length > 0) {
          setActionData({ errors });
          return;
        }

        await sessionQueries.create({
          plan_id: planId,
          name: name.trim(),
        });

        const updatedSessions = await sessionQueries.getByPlanId(planId);
        setSessions(updatedSessions);
        setActionData({ success: true });
        setShowAddForm(false);
      }

      if (intent === "edit_session") {
        const sessionId = formData.get("session_id") as string;
        const name = formData.get("name") as string;

        const errors: Record<string, string> = {};
        if (!name?.trim()) {
          errors.name = "Session name is required";
        }

        if (Object.keys(errors).length > 0) {
          setActionData({ errors });
          return;
        }

        await sessionQueries.update(parseInt(sessionId), {
          plan_id: planId,
          name: name.trim(),
        });

        const updatedSessions = await sessionQueries.getByPlanId(planId);
        setSessions(updatedSessions);
        setActionData({ success: true });
      }

      if (intent === "delete_session") {
        const sessionId = formData.get("session_id") as string;
        await sessionQueries.softDelete(parseInt(sessionId));

        const updatedSessions = await sessionQueries.getByPlanId(planId);
        setSessions(updatedSessions);
        setActionData({ success: true });
      }
    } catch (error) {
      setActionData({
        errors: { form: "Operation failed. Please try again." },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Reset form after successful submission
  useEffect(() => {
    if (actionData?.success) {
      setShowAddForm(false);
    }
  }, [actionData?.success]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Plan not found
      </div>
    );
  }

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
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                  {plan.name}
                </h1>
                <p className="text-sm text-gray-300">
                  Created {formatDate(plan.created_at)}
                </p>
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
              {sessions.length} session{sessions.length !== 1 ? "s" : ""}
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
                <h2 className="text-lg font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                  Sessions
                </h2>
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
                      icon={<LuClock className="w-16 h-16 mx-auto" />}
                      title="No sessions added yet"
                      message="Add your first session to get started with this plan."
                      action={{
                        label: "Add Session",
                        onClick: () => setShowAddForm(true),
                      }}
                    />
                  )}
                  {showAddForm && (
                    <div className="p-4 bg-white/5 border-t border-white/10">
                      <FormContainer>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            handleFormSubmit(formData);
                          }}
                          className="space-y-4"
                        >
                          <input
                            type="hidden"
                            name="intent"
                            value="add_session"
                          />

                          <FormError error={actionData?.errors?.form} />

                          <InputGroup
                            label="Session Name"
                            name="name"
                            required
                            error={actionData?.errors?.name}
                          >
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
                              isSubmitting={isSubmitting}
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
                        </form>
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
                      actionData={actionData}
                      isSubmitting={isSubmitting}
                      onFormSubmit={handleFormSubmit}
                    />
                  ))}
                  {showAddForm && (
                    <div className="p-4 bg-white/5 border-t border-white/10">
                      <FormContainer>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            handleFormSubmit(formData);
                          }}
                          className="space-y-4"
                        >
                          <input
                            type="hidden"
                            name="intent"
                            value="add_session"
                          />

                          <FormError error={actionData?.errors?.form} />

                          <InputGroup
                            label="Session Name"
                            name="name"
                            required
                            error={actionData?.errors?.name}
                          >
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
                              isSubmitting={isSubmitting}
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
                        </form>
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

function PlanSessionCard({
  session,
  index,
  planId,
  actionData,
  isSubmitting,
  onFormSubmit,
}: {
  session: any;
  index: number;
  planId: number;
  actionData: any;
  isSubmitting: boolean;
  onFormSubmit: (formData: FormData) => Promise<void>;
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Reset editing state after successful submission
  useEffect(() => {
    if (actionData?.success) {
      setIsEditing(false);
      setShowDeleteConfirm(false);
    }
  }, [actionData?.success]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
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
                    href={`/sessions/${session.id}`}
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
            animation: "slideDown 0.3s ease-out",
          }}
        >
          <div className="p-4">
            <FormContainer>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  onFormSubmit(formData);
                }}
                className="space-y-4"
              >
                <input type="hidden" name="intent" value="edit_session" />
                <input type="hidden" name="session_id" value={session.id} />

                <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-4">
                  Edit Session #{index + 1}
                </h3>

                <FormError error={actionData?.errors?.form} />

                <InputGroup
                  label="Session Name"
                  name="name"
                  required
                  error={actionData?.errors?.name}
                >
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
                    isSubmitting={isSubmitting}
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
              </form>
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
                href={`/sessions/${session.id}`}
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
            href={`/sessions/${session.id}`}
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
        onConfirm={async () => {
          const formData = new FormData();
          formData.set("intent", "delete_session");
          formData.set("session_id", session.id.toString());
          await onFormSubmit(formData);
          setShowDeleteConfirm(false);
        }}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={isSubmitting}
      />
    </div>
  );
}
