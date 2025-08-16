import type { Route } from "./+types/workout-sessions";
import { sessionQueries } from "~/db/queries";
import { useState } from "react";
import { Form, useFetcher } from "react-router";

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const planId = url.searchParams.get("plan_id");

  const sessions = planId
    ? sessionQueries.getByPlanId(parseInt(planId))
    : sessionQueries.getWithExerciseCount();

  return { sessions, planId };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const sessionId = formData.get("sessionId");

  if (intent === "delete" && sessionId) {
    try {
      sessionQueries.softDelete(parseInt(sessionId as string));
      return { success: true };
    } catch (error) {
      return { error: "Failed to delete workout session" };
    }
  }

  if (intent === "complete" && sessionId) {
    try {
      sessionQueries.complete(parseInt(sessionId as string));
      return { success: true };
    } catch (error) {
      return { error: "Failed to complete workout session" };
    }
  }

  if (intent === "uncomplete" && sessionId) {
    try {
      sessionQueries.uncomplete(parseInt(sessionId as string));
      return { success: true };
    } catch (error) {
      return { error: "Failed to mark workout session as incomplete" };
    }
  }

  return { error: "Invalid action" };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Workout Sessions - Exercise Tracker" },
    { name: "description", content: "View and manage your workout sessions" },
  ];
}

const SESSIONS_PER_PAGE = 8;

export default function WorkoutSessions({ loaderData }: Route.ComponentProps) {
  const { sessions, planId } = loaderData;
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter sessions by status and search query
  const filteredSessions = sessions
    .filter((session: any) => {
      if (statusFilter === "completed") return session.completed_at;
      if (statusFilter === "pending") return !session.completed_at;
      if (statusFilter === "upcoming") {
        const today = new Date();
        const sessionDate = new Date(session.scheduled_date);
        return sessionDate > today && !session.completed_at;
      }
      if (statusFilter === "overdue") {
        const today = new Date();
        const sessionDate = new Date(session.scheduled_date);
        return sessionDate < today && !session.completed_at;
      }
      return true;
    })
    .filter((session: any) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        session.name.toLowerCase().includes(query) ||
        session.plan_name?.toLowerCase().includes(query)
      );
    });

  // Get unique statuses for filter
  const statuses = ["all", "pending", "upcoming", "overdue", "completed"];

  // Pagination logic
  const totalPages = Math.ceil(filteredSessions.length / SESSIONS_PER_PAGE);
  const startIndex = (currentPage - 1) * SESSIONS_PER_PAGE;
  const currentSessions = filteredSessions.slice(
    startIndex,
    startIndex + SESSIONS_PER_PAGE
  );

  // Reset to page 1 when status or search changes
  const handleStatusChange = (status: string) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setCurrentPage(1);
  };

  const formatStatus = (status: string) => {
    const statusLabels: Record<string, string> = {
      all: "All Sessions",
      pending: "Pending",
      upcoming: "Upcoming",
      overdue: "Overdue",
      completed: "Completed",
    };
    return statusLabels[status] || status;
  };

  const getSessionStatus = (session: any) => {
    if (session.completed_at) return "completed";

    const today = new Date();
    const sessionDate = new Date(session.scheduled_date);

    if (sessionDate.toDateString() === today.toDateString()) return "today";
    if (sessionDate > today) return "upcoming";
    return "overdue";
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                {planId ? "Workout Sessions" : "All Sessions"}
              </h1>
              <p className="text-sm text-gray-300 mt-1">
                {filteredSessions.length} session
                {filteredSessions.length !== 1 ? "s" : ""} available
              </p>
            </div>
            <div className="flex gap-2">
              {planId && (
                <a
                  href="/workout-sessions"
                  className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-3 py-2 rounded-lg font-medium text-sm hover:from-gray-500 hover:to-gray-600 transition-all shadow-lg"
                >
                  View All
                </a>
              )}
              <a
                href={`/workout-sessions/new${planId ? `?plan_id=${planId}` : ""}`}
                className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-transparent transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span className="hidden sm:inline">New Session</span>
                <span className="sm:hidden">New</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Search Bar and Filters */}
      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-3">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Status Filter - Half Width */}
            <div className="flex-1 md:w-1/2">
              <div className="flex gap-2 overflow-x-auto">
                {statuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={`px-3 py-3 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-1 ${
                      statusFilter === status
                        ? 'bg-gradient-to-r from-indigo-500/30 to-slate-500/30 text-indigo-200 border-2 border-indigo-400/50 shadow-lg'
                        : 'bg-white/10 text-gray-300 border-2 border-transparent hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    {formatStatus(status)}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar - Half Width */}
            <div className="flex-1 md:w-1/2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="block w-full pl-10 pr-10 py-3 bg-white/10 border border-white/20 rounded-lg text-base placeholder-gray-400 text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                  placeholder="Search sessions..."
                />
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    aria-label="Clear search"
                  >
                    <svg className="h-5 w-5 text-gray-400 hover:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sessions List */}
      <main className="px-4 py-4">
        <div className="space-y-3">
          {currentSessions.map((session: any) => (
            <WorkoutSessionCard key={session.id} session={session} />
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 mb-6">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        {/* Empty state */}
        {filteredSessions.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              {searchQuery ? (
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-16 h-16 mx-auto"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8 7V3a2 2 0 012-2h2a2 2 0 012 2v4m-6 8a5 5 0 1010 0v-8a5 5 0 00-10 0v8z"
                  />
                </svg>
              )}
            </div>
            <h3 className="text-lg font-medium text-gray-100 mb-1">
              {searchQuery ? "No search results" : "No workout sessions found"}
            </h3>
            <p className="text-gray-300">
              {searchQuery
                ? `No sessions match "${searchQuery}". Try a different search term.`
                : "Create your first workout session to get started."}
            </p>
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="mt-3 text-indigo-400 hover:text-indigo-300 font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Search results info */}
        {searchQuery && filteredSessions.length > 0 && (
          <div className="mb-4 px-1">
            <p className="text-sm text-gray-300">
              Found {filteredSessions.length} session
              {filteredSessions.length !== 1 ? "s" : ""} matching "{searchQuery}
              "
              {statusFilter !== "all" && (
                <span> in {formatStatus(statusFilter)}</span>
              )}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function WorkoutSessionCard({ session }: { session: any }) {
  const fetcher = useFetcher();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = () => {
    fetcher.submit(
      { intent: "delete", sessionId: session.id.toString() },
      { method: "post" }
    );
    setShowDeleteConfirm(false);
  };

  const handleToggleComplete = () => {
    const intent = session.completed_at ? "uncomplete" : "complete";
    fetcher.submit(
      { intent, sessionId: session.id.toString() },
      { method: "post" }
    );
  };

  const getSessionStatus = (session: any) => {
    if (session.completed_at) return "completed";

    const today = new Date();
    const sessionDate = new Date(session.scheduled_date);

    if (sessionDate.toDateString() === today.toDateString()) return "today";
    if (sessionDate > today) return "upcoming";
    return "overdue";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const status = getSessionStatus(session);
  const statusColors = {
    completed: "bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 border border-green-400/30",
    today: "bg-gradient-to-r from-orange-500/20 to-orange-600/20 text-orange-200 border border-orange-400/30",
    upcoming: "bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 border border-indigo-400/30",
    overdue: "bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-200 border border-red-400/30",
  };

  const statusLabels = {
    completed: "Completed",
    today: "Today",
    upcoming: "Upcoming",
    overdue: "Overdue",
  };

  return (
    <div className="glass-card-light rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300">
      <a
        href={`/workout-sessions/${session.id}`}
        className="block p-4 hover:bg-white/5 transition-colors"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent text-lg hover:from-indigo-100 hover:to-slate-100 transition-all">
                {session.name}
              </h3>
              {status === "completed" && (
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
              )}
            </div>
            <div className="text-sm text-gray-400 mb-2">
              {formatDate(session.scheduled_date)}
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              <span
                className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${statusColors[status as keyof typeof statusColors]}`}
              >
                {statusLabels[status as keyof typeof statusLabels]}
              </span>
              <span className="inline-block px-2 py-1 bg-white/10 text-gray-300 text-xs font-medium rounded-full border border-white/20">
                {session.plan_name}
              </span>
              {session.exercise_count !== undefined && (
                <span className="inline-block px-2 py-1 bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-200 text-xs font-medium rounded-full border border-purple-400/30">
                  {session.exercise_count} exercise
                  {session.exercise_count !== 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>
        </div>
      </a>

      {/* Action Buttons - outside the link */}
      <div className="px-4 pb-4">
        <div className="flex items-center justify-end gap-2">
          {!session.completed_at && (
            <button
              onClick={handleToggleComplete}
              className="p-2 hover:bg-green-500/20 rounded-lg transition-colors text-green-400 hover:text-green-300"
              aria-label="Mark as complete"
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
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </button>
          )}
          <a
            href={`/workout-sessions/${session.id}/edit`}
            className="p-2 hover:bg-indigo-500/20 rounded-lg transition-colors text-indigo-400 hover:text-indigo-300"
            aria-label="Edit session"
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
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </a>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
            aria-label="Delete session"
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>


      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-card rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-100 mb-2">
              Delete Session
            </h3>
            <p className="text-gray-300 mb-4">
              Are you sure you want to delete "{session.name}"? This will also
              delete all related exercise sets. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-white/30 rounded-lg hover:bg-white/10 transition-colors text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={fetcher.state === "submitting"}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 text-white px-4 py-2 rounded-lg hover:from-red-500 hover:to-red-600 disabled:opacity-50 transition-all shadow-lg"
              >
                {fetcher.state === "submitting" ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reuse the same pagination component
function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, "...", totalPages];
    }

    if (currentPage >= totalPages - 2) {
      return [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      "...",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "...",
      totalPages,
    ];
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex items-center justify-center space-x-1">
      {/* Previous button */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg border border-white/30 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-300"
        aria-label="Previous page"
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
      </button>

      {/* Page numbers */}
      {visiblePages.map((page, index) => (
        <button
          key={index}
          onClick={() => typeof page === "number" && onPageChange(page)}
          disabled={page === "..."}
          className={`min-w-[44px] h-11 px-3 rounded-lg border font-medium transition-colors ${
            page === currentPage
              ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white border-indigo-500 shadow-lg"
              : page === "..."
                ? "border-transparent cursor-default text-gray-400"
                : "border-white/30 text-gray-300 hover:bg-white/10 hover:text-white"
          }`}
        >
          {page}
        </button>
      ))}

      {/* Next button */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg border border-white/30 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-300"
        aria-label="Next page"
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
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>
    </div>
  );
}
