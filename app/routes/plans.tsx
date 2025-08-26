import { planQueries } from "~/db/queries";
import { useState, useEffect } from "react";
import {
  LuSearch,
  LuCalendar,
  LuEye,
  LuEyeOff,
  LuRefreshCw,
} from "react-icons/lu";
import {
  ListHeader,
  SearchBar,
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
    { title: "Plans - Exercise Tracker" },
    { name: "description", content: "View and manage your workout plans" },
  ];
}

const PLANS_PER_PAGE = 6;

export default function Plans() {
  const [plans, setPlans] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  console.log(">> plans", plans);
  const loadPlans = async () => {
    try {
      const data = await planQueries.getWithSessionCount();
      setPlans(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load plans:", error);
      setPlans([]);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    loadPlans();
    setIsLoading(false);
  }, []);

  // // Reload plans when the page comes back into focus (e.g., after navigating back from another route)
  // useEffect(() => {
  //   const handleFocus = () => {
  //     loadPlans();
  //   };

  //   const handleVisibilityChange = () => {
  //     if (!document.hidden) {
  //       loadPlans();
  //     }
  //   };

  //   window.addEventListener("focus", handleFocus);
  //   document.addEventListener("visibilitychange", handleVisibilityChange);

  //   return () => {
  //     window.removeEventListener("focus", handleFocus);
  //     document.removeEventListener("visibilitychange", handleVisibilityChange);
  //   };
  // }, []);

  // Filter plans by search query
  const filteredPlans = (plans || [])
    .filter((plan: any) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        plan.name.toLowerCase().includes(query) ||
        plan.description?.toLowerCase().includes(query)
      );
    })
    .sort((a: any, b: any) => {
      // Sort by created_at in descending order (newest first)
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return dateB.getTime() - dateA.getTime();
    });

  // Pagination logic
  const totalPages = Math.ceil(filteredPlans.length / PLANS_PER_PAGE);
  const startIndex = (currentPage - 1) * PLANS_PER_PAGE;
  const currentPlans = filteredPlans.slice(
    startIndex,
    startIndex + PLANS_PER_PAGE
  );

  // Reset to page 1 when search changes

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    loadPlans();
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen">
      <ListHeader
        title="Plans"
        count={filteredPlans.length}
        itemName="plan"
        createUrl="/plans/new"
        createLabel="New Plan"
        additionalActions={
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh plans"
          >
            <LuRefreshCw
              className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>
        }
      />

      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-3">
          <SearchBar
            value={searchQuery}
            onChange={handleSearchChange}
            onClear={clearSearch}
            placeholder="Search plans..."
          />
        </div>
      </div>

      <main className="px-4 py-4">
        <SearchResults
          searchQuery={searchQuery}
          count={filteredPlans.length}
          itemName="plan"
        />

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="text-gray-400">Loading plans...</div>
          </div>
        ) : (
          <div className="space-y-3">
            {currentPlans.map((plan: any) => (
              <PlanCard key={plan.id} plan={plan} onUpdate={loadPlans} />
            ))}
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-8 mb-6"
        />

        {filteredPlans.length === 0 && (
          <EmptyState
            icon={
              searchQuery ? (
                <LuSearch className="w-16 h-16 mx-auto" />
              ) : (
                <LuCalendar className="w-16 h-16 mx-auto" />
              )
            }
            title={searchQuery ? "No search results" : "No plans found"}
            message={
              searchQuery
                ? `No plans match "${searchQuery}". Try a different search term.`
                : "Create your first plan to get started."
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

function PlanCard({ plan, onUpdate }: { plan: any; onUpdate: () => void }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      await planQueries.softDelete(plan.id);
      onUpdate();
    } catch (error) {
      console.error("Failed to delete plan:", error);
    } finally {
      setIsSubmitting(false);
    }
    setShowDeleteConfirm(false);
  };

  const handleTogglePublished = async () => {
    setIsSubmitting(true);
    try {
      planQueries.togglePublished(plan.id);
      onUpdate();
    } catch (error) {
      console.error("Failed to toggle publish status:", error);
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
    <>
      <Card>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <CardTitle href={`/plans/${plan.id}`} label={plan.name} />
          </div>
          <div className="text-sm text-gray-300 mb-2">
            Created {formatDate(plan.created_at)}
          </div>
          {plan.description && (
            <div className="text-sm text-gray-400 mb-2">{plan.description}</div>
          )}
          <div className="flex flex-wrap gap-2">
            <StatusBadge variant={plan.published ? "success" : "neutral"}>
              {plan.published ? "Published" : "Draft"}
            </StatusBadge>
            <StatusBadge variant="neutral">
              {plan.session_count} session
              {plan.session_count !== 1 ? "s" : ""}
            </StatusBadge>
          </div>
        </div>
        <div className="ml-3 flex items-center gap-2">
          <button
            onClick={handleTogglePublished}
            disabled={isSubmitting}
            className={`p-2 rounded-lg font-medium text-sm transition-all duration-200 disabled:opacity-50 ${
              plan.published
                ? "bg-green-600/20 text-green-300 hover:bg-green-600/30 border border-green-500/30"
                : "bg-gray-600/20 text-gray-300 hover:bg-gray-600/30 border border-gray-500/30"
            }`}
            title={plan.published ? "Unpublish plan" : "Publish plan"}
          >
            {plan.published ? (
              <LuEyeOff className="w-4 h-4" />
            ) : (
              <LuEye className="w-4 h-4" />
            )}
          </button>
          <ActionButtons
            editUrl={`/plans/${plan.id}/edit`}
            onDelete={() => setShowDeleteConfirm(true)}
          />
        </div>
      </Card>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Plan"
        message={`Are you sure you want to delete "${plan.name}"? This will also delete all related sessions and exercise sets. This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={isSubmitting}
      />
    </>
  );
}
