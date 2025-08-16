import type { Route } from "./+types/plans.$id";
import { planQueries, sessionQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import { useState, useEffect } from "react";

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
    const scheduledDate = formData.get("scheduled_date") as string;
    const notes = formData.get("notes") as string;

    // Validation
    const errors: Record<string, string> = {};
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
      sessionQueries.create({
        plan_id: planId,
        name: name.trim(),
        scheduled_date: scheduledDate,
        notes: notes?.trim() || undefined,
      });

      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to add session. Please try again." } };
    }
  }

  if (intent === "edit_session") {
    const sessionId = formData.get("session_id") as string;
    const name = formData.get("name") as string;
    const scheduledDate = formData.get("scheduled_date") as string;
    const notes = formData.get("notes") as string;

    // Validation
    const errors: Record<string, string> = {};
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
      sessionQueries.update(parseInt(sessionId), {
        plan_id: planId,
        name: name.trim(),
        scheduled_date: scheduledDate,
        notes: notes?.trim() || undefined,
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

  if (intent === "complete_session") {
    const sessionId = formData.get("session_id") as string;
    try {
      sessionQueries.complete(parseInt(sessionId));
      return { success: true };
    } catch (error) {
      return { errors: { form: "Failed to complete session. Please try again." } };
    }
  }

  return { error: "Invalid action" };
}

export default function PlanDetails({ loaderData }: Route.ComponentProps) {
  const { plan, sessions } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const [showAddForm, setShowAddForm] = useState(false);

  const getDefaultScheduledDate = () => {
    if (sessions.length === 0) {
      // If no sessions, start tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toISOString().split('T')[0];
    }
    
    // Find the latest scheduled date
    const latestSession = sessions.reduce((latest: any, session: any) => {
      const sessionDate = new Date(session.scheduled_date);
      const latestDate = new Date(latest.scheduled_date);
      return sessionDate > latestDate ? session : latest;
    });
    
    // Add one day to the latest date
    const nextDay = new Date(latestSession.scheduled_date);
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay.toISOString().split('T')[0];
  };

  const getSessionStatus = (session: any) => {
    if (session.completed_at) return 'completed';
    
    const today = new Date();
    const sessionDate = new Date(session.scheduled_date);
    
    if (sessionDate.toDateString() === today.toDateString()) return 'today';
    if (sessionDate > today) return 'upcoming';
    return 'overdue';
  };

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
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </a>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">{plan.name}</h1>
                <p className="text-sm text-gray-300">Week starting {formatDate(plan.week_start_date)}</p>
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
            <span className="inline-block px-3 py-1 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 text-sm font-medium rounded-full border border-indigo-400/30">
              {sessions.length} session{sessions.length !== 1 ? 's' : ''}
            </span>
            <span className="inline-block px-3 py-1 bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 text-sm font-medium rounded-full border border-green-400/30">
              {sessions.filter((s: any) => s.completed_at).length} completed
            </span>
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
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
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
                    <div className="p-8 text-center">
                      <div className="text-gray-400 mb-2">
                        <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-gray-200 mb-1">No sessions added yet</h3>
                      <p className="text-gray-400 mb-4">Add your first session to get started with this plan.</p>
                      <button
                        onClick={() => setShowAddForm(true)}
                        className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl"
                      >
                        Add Session
                      </button>
                    </div>
                  )}
                  {showAddForm && (
                    <div className="p-4 bg-white/5 border-t border-white/10">
                      <Form method="post" className="space-y-4">
                        <input type="hidden" name="intent" value="add_session" />
                        
                        <div className="flex items-center gap-3 mb-4">
                          <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
                            1
                          </span>
                          <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Add Session</h3>
                        </div>

                        {actionData?.errors?.form && (
                          <div className="ml-11 bg-red-500/20 border border-red-400/30 rounded-lg p-3">
                            <p className="text-red-200 text-sm">{actionData.errors.form}</p>
                          </div>
                        )}

                        <div className="ml-11 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Session Name */}
                            <div>
                              <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-1">
                                Session Name *
                              </label>
                              <input
                                type="text"
                                id="name"
                                name="name"
                                list="session-names"
                                className={`w-full px-3 py-2 bg-white/10 border rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                                  actionData?.errors?.name ? 'border-red-400/50' : 'border-white/20'
                                }`}
                                placeholder="e.g., Monday Plan"
                              />
                              <datalist id="session-names">
                                <option value="Monday Plan" />
                                <option value="Tuesday Training" />
                                <option value="Wednesday Plan" />
                                <option value="Thursday Training" />
                                <option value="Friday Plan" />
                                <option value="Saturday Session" />
                                <option value="Sunday Session" />
                                <option value="Morning Plan" />
                                <option value="Evening Training" />
                                <option value="Cardio Session" />
                                <option value="Strength Training" />
                                <option value="HIIT Plan" />
                                <option value="Recovery Session" />
                                <option value="Core Training" />
                                <option value="Upper Body" />
                                <option value="Lower Body" />
                                <option value="Full Body" />
                              </datalist>
                              {actionData?.errors?.name && (
                                <p className="mt-1 text-sm text-red-300">{actionData.errors.name}</p>
                              )}
                            </div>

                            {/* Scheduled Date */}
                            <div>
                              <label htmlFor="scheduled_date" className="block text-sm font-medium text-gray-200 mb-1">
                                Scheduled Date *
                              </label>
                              <input
                                type="date"
                                id="scheduled_date"
                                name="scheduled_date"
                                defaultValue={getDefaultScheduledDate()}
                                className={`w-full px-3 py-2 bg-white/10 border rounded-lg text-sm text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                                  actionData?.errors?.scheduled_date ? 'border-red-400/50' : 'border-white/20'
                                }`}
                              />
                              {actionData?.errors?.scheduled_date && (
                                <p className="mt-1 text-sm text-red-300">{actionData.errors.scheduled_date}</p>
                              )}
                            </div>
                          </div>

                          {/* Notes */}
                          <div>
                            <label htmlFor="notes" className="block text-sm font-medium text-gray-200 mb-1">
                              Notes
                            </label>
                            <input
                              type="text"
                              id="notes"
                              name="notes"
                              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                              placeholder="Any specific notes for this session..."
                            />
                          </div>

                          {/* Form Actions */}
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={navigation.state === "submitting"}
                              className="bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-green-500 hover:to-green-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
                            >
                              {navigation.state === "submitting" ? "Adding..." : "Add Session"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowAddForm(false)}
                              className="bg-white/10 text-gray-300 px-4 py-2 rounded-lg font-medium text-sm hover:bg-white/20 hover:text-white transition-all border border-white/20"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </Form>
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
                      <Form method="post" className="space-y-4">
                        <input type="hidden" name="intent" value="add_session" />
                        
                        <div className="flex items-center gap-3 mb-4">
                          <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
                            {sessions.length + 1}
                          </span>
                          <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Add Session</h3>
                        </div>

                        {actionData?.errors?.form && (
                          <div className="ml-11 bg-red-500/20 border border-red-400/30 rounded-lg p-3">
                            <p className="text-red-200 text-sm">{actionData.errors.form}</p>
                          </div>
                        )}

                        <div className="ml-11 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Session Name */}
                            <div>
                              <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-1">
                                Session Name *
                              </label>
                              <input
                                type="text"
                                id="name"
                                name="name"
                                list="session-names"
                                className={`w-full px-3 py-2 bg-white/10 border rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                                  actionData?.errors?.name ? 'border-red-400/50' : 'border-white/20'
                                }`}
                                placeholder="e.g., Monday Plan"
                              />
                              <datalist id="session-names">
                                <option value="Monday Plan" />
                                <option value="Tuesday Training" />
                                <option value="Wednesday Plan" />
                                <option value="Thursday Training" />
                                <option value="Friday Plan" />
                                <option value="Saturday Session" />
                                <option value="Sunday Session" />
                                <option value="Morning Plan" />
                                <option value="Evening Training" />
                                <option value="Cardio Session" />
                                <option value="Strength Training" />
                                <option value="HIIT Plan" />
                                <option value="Recovery Session" />
                                <option value="Core Training" />
                                <option value="Upper Body" />
                                <option value="Lower Body" />
                                <option value="Full Body" />
                              </datalist>
                              {actionData?.errors?.name && (
                                <p className="mt-1 text-sm text-red-300">{actionData.errors.name}</p>
                              )}
                            </div>

                            {/* Scheduled Date */}
                            <div>
                              <label htmlFor="scheduled_date" className="block text-sm font-medium text-gray-200 mb-1">
                                Scheduled Date *
                              </label>
                              <input
                                type="date"
                                id="scheduled_date"
                                name="scheduled_date"
                                defaultValue={getDefaultScheduledDate()}
                                className={`w-full px-3 py-2 bg-white/10 border rounded-lg text-sm text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all ${
                                  actionData?.errors?.scheduled_date ? 'border-red-400/50' : 'border-white/20'
                                }`}
                              />
                              {actionData?.errors?.scheduled_date && (
                                <p className="mt-1 text-sm text-red-300">{actionData.errors.scheduled_date}</p>
                              )}
                            </div>
                          </div>

                          {/* Notes */}
                          <div>
                            <label htmlFor="notes" className="block text-sm font-medium text-gray-200 mb-1">
                              Notes
                            </label>
                            <input
                              type="text"
                              id="notes"
                              name="notes"
                              className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                              placeholder="Any specific notes for this session..."
                            />
                          </div>

                          {/* Form Actions */}
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={navigation.state === "submitting"}
                              className="bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-green-500 hover:to-green-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
                            >
                              {navigation.state === "submitting" ? "Adding..." : "Add Session"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowAddForm(false)}
                              className="bg-white/10 text-gray-300 px-4 py-2 rounded-lg font-medium text-sm hover:bg-white/20 hover:text-white transition-all border border-white/20"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </Form>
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

  // Reset editing state after successful submission
  useEffect(() => {
    if (actionData?.success && navigation.state !== "submitting") {
      setIsEditing(false);
      setShowDeleteConfirm(false);
    }
  }, [actionData?.success, navigation.state]);

  const getSessionStatus = (session: any) => {
    if (session.completed_at) return 'completed';
    
    const today = new Date();
    const sessionDate = new Date(session.scheduled_date);
    
    if (sessionDate.toDateString() === today.toDateString()) return 'today';
    if (sessionDate > today) return 'upcoming';
    return 'overdue';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateForInput = (dateString: string) => {
    return new Date(dateString).toISOString().split('T')[0];
  };

  const status = getSessionStatus(session);
  const statusColors = {
    completed: 'bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 border border-green-400/30',
    today: 'bg-gradient-to-r from-orange-500/20 to-orange-600/20 text-orange-200 border border-orange-400/30',
    upcoming: 'bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 border border-indigo-400/30',
    overdue: 'bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-200 border border-red-400/30'
  };

  const statusLabels = {
    completed: 'Completed',
    today: 'Today',
    upcoming: 'Upcoming',
    overdue: 'Overdue'
  };

  if (isEditing) {
    return (
      <div className="p-4 bg-white/5 border-t border-white/10">
        <Form method="post" className="space-y-4">
          <input type="hidden" name="intent" value="edit_session" />
          <input type="hidden" name="session_id" value={session.id} />
          
          <div className="flex items-center gap-3 mb-4">
            <span className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 rounded-full flex items-center justify-center text-sm font-medium border border-indigo-400/30">
              {index + 1}
            </span>
            <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Session</h3>
          </div>

          <div className="ml-11 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Session Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-200 mb-1">
                  Session Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  defaultValue={session.name}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                />
              </div>

              {/* Scheduled Date */}
              <div>
                <label htmlFor="scheduled_date" className="block text-sm font-medium text-gray-200 mb-1">
                  Scheduled Date *
                </label>
                <input
                  type="date"
                  id="scheduled_date"
                  name="scheduled_date"
                  defaultValue={formatDateForInput(session.scheduled_date)}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-200 mb-1">
                Notes
              </label>
              <input
                type="text"
                id="notes"
                name="notes"
                defaultValue={session.notes || ""}
                className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-sm text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                placeholder="Any specific notes..."
              />
            </div>

            {/* Error Message */}
            {actionData?.errors?.form && (
              <div className="bg-red-500/20 border border-red-400/30 rounded-lg p-3">
                <p className="text-red-200 text-sm">{actionData.errors.form}</p>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={navigation.state === "submitting"}
                className="bg-gradient-to-r from-green-600 to-green-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-green-500 hover:to-green-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
              >
                {navigation.state === "submitting" ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-white/10 text-gray-300 px-4 py-2 rounded-lg font-medium text-sm hover:bg-white/20 hover:text-white transition-all border border-white/20"
              >
                Cancel
              </button>
            </div>
          </div>
        </Form>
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
                <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${statusColors[status as keyof typeof statusColors]}`}>
                  {statusLabels[status as keyof typeof statusLabels]}
                </span>
                <span className="text-sm text-gray-400">
                  {formatDate(session.scheduled_date)}
                </span>
                {session.completed_at && (
                  <span className="text-sm text-green-300">
                    Completed {formatDate(session.completed_at)}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {session.notes && (
            <div className="ml-11">
              <p className="text-sm text-gray-400">{session.notes}</p>
            </div>
          )}
        </div>

        <div className="ml-3 flex items-center gap-1">
          <a
            href={`/workout-sessions/${session.id}`}
            className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-3 py-1 rounded-lg font-medium text-xs hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg hover:shadow-xl"
          >
            View
          </a>
          {!session.completed_at && (
            <Form method="post" className="inline">
              <input type="hidden" name="intent" value="complete_session" />
              <input type="hidden" name="session_id" value={session.id} />
              <button
                type="submit"
                className="p-2 hover:bg-green-500/20 rounded-lg transition-colors text-green-400 hover:text-green-300"
                aria-label="Mark as complete"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </button>
            </Form>
          )}
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 hover:bg-indigo-500/20 rounded-lg transition-colors text-indigo-400 hover:text-indigo-300"
            aria-label="Edit session"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
            aria-label="Delete session"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card-light rounded-lg p-6 max-w-sm w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-2">Delete Session</h3>
            <p className="text-gray-300 mb-4">
              Are you sure you want to remove "{session.name}" from this plan? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 bg-white/10 text-gray-300 border border-white/20 rounded-lg hover:bg-white/20 hover:text-white transition-all"
              >
                Cancel
              </button>
              <Form method="post" className="flex-1">
                <input type="hidden" name="intent" value="delete_session" />
                <input type="hidden" name="session_id" value={session.id} />
                <button
                  type="submit"
                  disabled={navigation.state === "submitting"}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-lg hover:from-red-500 hover:to-red-600 disabled:opacity-50 transition-all shadow-lg hover:shadow-xl"
                >
                  {navigation.state === "submitting" ? "Deleting..." : "Delete"}
                </button>
              </Form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}