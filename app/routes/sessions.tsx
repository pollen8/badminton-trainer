import { sessionQueries } from "~/db/queries";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router";
import { LuSearch, LuX, LuClock } from "react-icons/lu";
import {
  ListHeader,
  SearchBar,
  FilterButtons,
  Card,
  StatusBadge,
  ActionButtons,
  EmptyState,
  ConfirmDialog,
  SearchResults,
} from "~/components/list";
import { Pagination } from "~/components/Pagination";
import { CardTitle } from "~/components/list/CardTitle";

export function meta() {
  return [
    { title: "Workout Sessions - Exercise Tracker" },
    { name: "description", content: "View and manage your workout sessions" },
  ];
}

const SESSIONS_PER_PAGE = 8;

export default function Sessions() {
  const [searchParams] = useSearchParams();
  const planId = searchParams.get("plan_id");
  const [sessions, setSessions] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadSessions = async () => {
    try {
      const data = planId
        ? await sessionQueries.getByPlanId(parseInt(planId))
        : await sessionQueries.getWithExerciseCount();
      setSessions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load sessions:', error);
      setSessions([]);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await loadSessions();
      setIsLoading(false);
    };
    
    loadData();
  }, [planId]);

  // Filter sessions by search query
  const filteredSessions = (sessions || []).filter((session: any) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      session.name.toLowerCase().includes(query) ||
      session.plan_name?.toLowerCase().includes(query)
    );
  });

  // Remove status filter since sessions don't have completion status
  const statuses: string[] = [];

  // Pagination logic
  const totalPages = Math.ceil(filteredSessions.length / SESSIONS_PER_PAGE);
  const startIndex = (currentPage - 1) * SESSIONS_PER_PAGE;
  const currentSessions = filteredSessions.slice(
    startIndex,
    startIndex + SESSIONS_PER_PAGE
  );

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
      completed: "Completed",
    };
    return statusLabels[status] || status;
  };

  return (
    <div className="min-h-screen">
      <ListHeader
        title={planId ? "Workout Sessions" : "All Sessions"}
        count={filteredSessions.length}
        itemName="session"
        createUrl={`/sessions/new${planId ? `?plan_id=${planId}` : ""}`}
        createLabel="New Session"
        additionalActions={
          planId && (
            <a
              href="/sessions"
              className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-3 py-2 rounded-lg font-medium text-sm hover:from-gray-500 hover:to-gray-600 transition-all shadow-lg"
            >
              View All
            </a>
          )
        }
      />

      {/* Search and Filters with Special Two-Column Layout */}
      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-3">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Bar - Full Width */}
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LuSearch className="h-5 w-5 text-gray-400" />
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
                    <LuX className="h-5 w-5 text-gray-400 hover:text-gray-300" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sessions List */}
      <main className="px-4 py-4">
        <SearchResults
          searchQuery={searchQuery}
          count={filteredSessions.length}
          itemName="session"
          filterName={undefined}
        />

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="text-gray-400">Loading sessions...</div>
          </div>
        ) : (
          <div className="space-y-3">
            {currentSessions.map((session: any) => (
              <SessionCard key={session.id} session={session} onUpdate={loadSessions} />
            ))}
          </div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-8 mb-6"
        />

        {/* Empty state */}
        {filteredSessions.length === 0 && (
          <EmptyState
            icon={
              searchQuery ? (
                <LuSearch className="w-16 h-16 mx-auto" />
              ) : (
                <LuClock className="w-16 h-16 mx-auto" />
              )
            }
            title={
              searchQuery ? "No search results" : "No workout sessions found"
            }
            message={
              searchQuery
                ? `No sessions match "${searchQuery}". Try a different search term.`
                : "Create your first workout session to get started."
            }
            action={
              searchQuery
                ? { label: "Clear search", onClick: clearSearch }
                : undefined
            }
          />
        )}
      </main>
    </div>
  );
}

function SessionCard({ session, onUpdate }: { session: any; onUpdate: () => void }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      await sessionQueries.softDelete(session.id);
      setShowDeleteConfirm(false);
      await onUpdate();
    } catch (error) {
      console.error('Failed to delete session:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Card>
      <div className="flex-1">
        <CardTitle
          href={`/sessions/${session.id}`}
          label={session.name}
        />

        <div className="text-sm text-gray-400 mb-2 mt-1">
          {formatDate(session.created_at)}
        </div>
        <div className="flex flex-wrap gap-2 mb-2">
          <StatusBadge variant="neutral">
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-block w-2 h-2 rounded-full ${session.plan_published ? "bg-green-400" : "bg-gray-500"}`}
              ></span>
              {session.plan_name}
            </div>
          </StatusBadge>
          {session.exercise_count !== undefined && (
            <StatusBadge variant="purple">
              {session.exercise_count} exercise
              {session.exercise_count !== 1 ? "s" : ""}
            </StatusBadge>
          )}
        </div>
      </div>
      <div className="ml-3 flex items-center gap-2">
        <ActionButtons
          editUrl={`/sessions/${session.id}/edit`}
          onDelete={() => setShowDeleteConfirm(true)}
        />
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Session"
        message={`Are you sure you want to delete "${session.name}"? This will also delete all related exercise sets. This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={isSubmitting}
      />
    </Card>
  );
}
