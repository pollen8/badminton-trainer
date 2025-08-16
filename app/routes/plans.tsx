import type { Route } from "./+types/plans";
import { planQueries } from "~/db/queries";
import { useState } from "react";
import { Form, useFetcher } from "react-router";

export function loader() {
  const plans = planQueries.getWithSessionCount();
  return { plans };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const planId = formData.get("planId");

  if (intent === "delete" && planId) {
    try {
      planQueries.softDelete(parseInt(planId as string));
      return { success: true };
    } catch (error) {
      return { error: "Failed to delete plan" };
    }
  }

  return { error: "Invalid action" };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Plans - Exercise Tracker" },
    { name: "description", content: "View and manage your workout plans" },
  ];
}

const PLANS_PER_PAGE = 6;

export default function Plans({ loaderData }: Route.ComponentProps) {
  const { plans } = loaderData;
  const [currentPage, setCurrentPage] = useState(1);
  const [timeFilter, setTimeFilter] = useState<string>('current');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter plans by time period and search query
  const filteredPlans = plans
    .filter((plan: any) => {
      if (timeFilter === 'current') {
        const now = new Date();
        const currentWeekStart = new Date(now);
        currentWeekStart.setDate(now.getDate() - now.getDay()); // Start of current week (Sunday)
        const currentWeekEnd = new Date(currentWeekStart);
        currentWeekEnd.setDate(currentWeekStart.getDate() + 6); // End of current week (Saturday)
        
        const planWeekStart = new Date(plan.week_start_date);
        const planWeekEnd = new Date(planWeekStart);
        planWeekEnd.setDate(planWeekStart.getDate() + 6);
        
        // Check if the plan week overlaps with the current week
        return planWeekStart <= currentWeekEnd && planWeekEnd >= currentWeekStart;
      }
      if (timeFilter === 'upcoming') {
        const now = new Date();
        const weekStart = new Date(plan.week_start_date);
        return weekStart > now;
      }
      if (timeFilter === 'past') {
        const now = new Date();
        const weekStart = new Date(plan.week_start_date);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        return weekEnd < now;
      }
      return true;
    })
    .filter((plan: any) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        plan.name.toLowerCase().includes(query) ||
        plan.description?.toLowerCase().includes(query)
      );
    })
    .sort((a: any, b: any) => {
      // Sort by week_start_date in ascending order (earliest first)
      const dateA = new Date(a.week_start_date);
      const dateB = new Date(b.week_start_date);
      return dateA.getTime() - dateB.getTime();
    });

  // Get unique time periods for filter
  const timePeriods = ['all', 'current', 'upcoming', 'past'];

  // Pagination logic
  const totalPages = Math.ceil(filteredPlans.length / PLANS_PER_PAGE);
  const startIndex = (currentPage - 1) * PLANS_PER_PAGE;
  const currentPlans = filteredPlans.slice(startIndex, startIndex + PLANS_PER_PAGE);

  // Reset to page 1 when filter or search changes
  const handleTimeFilterChange = (filter: string) => {
    setTimeFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  const formatTimePeriod = (period: string) => {
    const periods: Record<string, string> = {
      'all': 'All Plans',
      'current': 'Current Week',
      'upcoming': 'Upcoming',
      'past': 'Past Plans'
    };
    return periods[period] || period;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getWeekEndDate = (startDate: string) => {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return end.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getPlanStatus = (startDate: string) => {
    const now = new Date();
    const currentWeekStart = new Date(now);
    currentWeekStart.setDate(now.getDate() - now.getDay()); // Start of current week (Sunday)
    const currentWeekEnd = new Date(currentWeekStart);
    currentWeekEnd.setDate(currentWeekStart.getDate() + 6); // End of current week (Saturday)
    
    const planWeekStart = new Date(startDate);
    const planWeekEnd = new Date(planWeekStart);
    planWeekEnd.setDate(planWeekStart.getDate() + 6);
    
    // Check if the plan week overlaps with the current week
    if (planWeekStart <= currentWeekEnd && planWeekEnd >= currentWeekStart) return 'current';
    if (planWeekStart > currentWeekEnd) return 'upcoming';
    return 'past';
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Plans</h1>
              <p className="text-sm text-gray-300 mt-1">
                {filteredPlans.length} plan{filteredPlans.length !== 1 ? 's' : ''} available
              </p>
            </div>
            <a
              href="/plans/new"
              className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-transparent transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">New Plan</span>
              <span className="sm:hidden">New</span>
            </a>
          </div>
        </div>
      </header>

      {/* Search Bar and Filters */}
      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-3">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Time Filter - Half Width */}
            <div className="flex-1 md:w-1/2">
              <div className="flex gap-2 overflow-x-auto">
                {timePeriods.map(period => (
                  <button
                    key={period}
                    onClick={() => handleTimeFilterChange(period)}
                    className={`px-3 py-3 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-1 ${
                      timeFilter === period
                        ? 'bg-gradient-to-r from-indigo-500/30 to-slate-500/30 text-indigo-200 border-2 border-indigo-400/50 shadow-lg'
                        : 'bg-white/10 text-gray-300 border-2 border-transparent hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    {formatTimePeriod(period)}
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
                  placeholder="Search plans..."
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

      {/* Plans List */}
      <main className="px-4 py-4">
        <div className="space-y-3">
          {currentPlans.map((plan: any) => (
            <PlanCard key={plan.id} plan={plan} />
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
        {filteredPlans.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              {searchQuery ? (
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              ) : (
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3a2 2 0 012-2h2a2 2 0 012 2v4m-6 8a5 5 0 1010 0v-8a5 5 0 00-10 0v8z" />
                </svg>
              )}
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              {searchQuery ? 'No search results' : 'No plans found'}
            </h3>
            <p className="text-gray-300">
              {searchQuery 
                ? `No plans match "${searchQuery}". Try a different search term.`
                : 'Create your first plan plan to get started.'
              }
            </p>
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="mt-3 text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {/* Search results info */}
        {searchQuery && filteredPlans.length > 0 && (
          <div className="mb-4 px-1">
            <p className="text-sm text-gray-300">
              Found {filteredPlans.length} plan{filteredPlans.length !== 1 ? 's' : ''} matching "{searchQuery}"
              {timeFilter !== 'all' && (
                <span> in {formatTimePeriod(timeFilter)}</span>
              )}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function PlanCard({ plan }: { plan: any }) {
  const fetcher = useFetcher();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const handleDelete = () => {
    fetcher.submit(
      { intent: "delete", planId: plan.id.toString() },
      { method: "post" }
    );
    setShowDeleteConfirm(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getWeekEndDate = (startDate: string) => {
    const start = new Date(startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return end.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getPlanStatus = (startDate: string) => {
    const now = new Date();
    const currentWeekStart = new Date(now);
    currentWeekStart.setDate(now.getDate() - now.getDay()); // Start of current week (Sunday)
    const currentWeekEnd = new Date(currentWeekStart);
    currentWeekEnd.setDate(currentWeekStart.getDate() + 6); // End of current week (Saturday)
    
    const planWeekStart = new Date(startDate);
    const planWeekEnd = new Date(planWeekStart);
    planWeekEnd.setDate(planWeekStart.getDate() + 6);
    
    // Check if the plan week overlaps with the current week
    if (planWeekStart <= currentWeekEnd && planWeekEnd >= currentWeekStart) return 'current';
    if (planWeekStart > currentWeekEnd) return 'upcoming';
    return 'past';
  };

  const status = getPlanStatus(plan.week_start_date);
  const statusColors = {
    current: 'bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 border border-green-400/30',
    upcoming: 'bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 border border-indigo-400/30',
    past: 'bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-300 border border-gray-400/30'
  };

  const statusLabels = {
    current: 'Current Week',
    upcoming: 'Upcoming',
    past: 'Past'
  };

  return (
    <div className="glass-card-light rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <a 
                href={`/plans/${plan.id}`}
                className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent text-lg hover:from-indigo-100 hover:to-slate-100 transition-all"
              >
                {plan.name}
              </a>
              {status === 'current' && (
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
              )}
            </div>
            <div className="text-sm text-gray-300 mb-2">
              {formatDate(plan.week_start_date)} - {getWeekEndDate(plan.week_start_date)}
            </div>
            {plan.description && (
              <div className="text-sm text-gray-400 mb-2">
                {plan.description}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${statusColors[status as keyof typeof statusColors]}`}>
                {statusLabels[status as keyof typeof statusLabels]}
              </span>
              <span className="inline-block px-2 py-1 bg-white/10 text-gray-300 text-xs font-medium rounded-full border border-white/20">
                {plan.session_count} session{plan.session_count !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          <div className="ml-3 flex items-center gap-2">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
              aria-label="Delete plan"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>


        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="glass-card rounded-lg p-6 max-w-sm w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-100 mb-2">Delete Plan</h3>
              <p className="text-gray-300 mb-4">
                Are you sure you want to delete "{plan.name}"? This will also delete all related sessions and exercise sets. This action cannot be undone.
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
    </div>
  );
}

// Reuse the same pagination component from exercises
function Pagination({ 
  currentPage, 
  totalPages, 
  onPageChange 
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
      return [1, 2, 3, 4, '...', totalPages];
    }

    if (currentPage >= totalPages - 2) {
      return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }

    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  const visiblePages = getVisiblePages();

  return (
    <div className="flex items-center justify-center space-x-1">
      {/* Previous button */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Previous page"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Page numbers */}
      {visiblePages.map((page, index) => (
        <button
          key={index}
          onClick={() => typeof page === 'number' && onPageChange(page)}
          disabled={page === '...'}
          className={`min-w-[44px] h-11 px-3 rounded-lg border font-medium transition-colors ${
            page === currentPage
              ? 'bg-blue-600 text-white border-blue-600'
              : page === '...'
              ? 'border-transparent cursor-default'
              : 'border-gray-300 hover:bg-gray-50'
          }`}
        >
          {page}
        </button>
      ))}

      {/* Next button */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Next page"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}