import type { Route } from "./+types/plans";
import { planQueries } from "~/db/queries";
import { useState } from "react";
import { Form, useFetcher } from "react-router";
import { 
  ListHeader, 
  SearchBar, 
  FilterButtons, 
  Card, 
  StatusBadge, 
  ActionButtons, 
  EmptyState, 
  ConfirmDialog, 
  SearchResults 
} from "~/components/list";
import { Pagination } from "~/components/Pagination";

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
      <ListHeader 
        title="Plans" 
        count={filteredPlans.length} 
        itemName="plan" 
        createUrl="/plans/new" 
        createLabel="New Plan" 
      />

      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-3">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 md:w-1/2">
              <FilterButtons 
                options={timePeriods} 
                selected={timeFilter} 
                onChange={handleTimeFilterChange} 
                formatLabel={formatTimePeriod} 
                className="pb-1"
              />
            </div>
            <div className="flex-1 md:w-1/2">
              <SearchBar 
                value={searchQuery} 
                onChange={handleSearchChange} 
                onClear={clearSearch} 
                placeholder="Search plans..." 
                className="-m-3 -mb-4"
              />
            </div>
          </div>
        </div>
      </div>

      <main className="px-4 py-4">
        <SearchResults 
          searchQuery={searchQuery} 
          count={filteredPlans.length} 
          itemName="plan" 
          filterName={timeFilter !== 'all' ? formatTimePeriod(timeFilter) : undefined} 
        />

        <div className="space-y-3">
          {currentPlans.map((plan: any) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>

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
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              ) : (
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3a2 2 0 012-2h2a2 2 0 012 2v4m-6 8a5 5 0 1010 0v-8a5 5 0 00-10 0v8z" />
                </svg>
              )
            }
            title={searchQuery ? 'No search results' : 'No plans found'}
            message={
              searchQuery 
                ? `No plans match "${searchQuery}". Try a different search term.`
                : 'Create your first plan to get started.'
            }
            action={searchQuery ? { label: 'Clear search', onClick: clearSearch } : undefined}
          />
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

  const getStatusVariant = (status: string) => {
    const variants: Record<string, 'success' | 'info' | 'neutral'> = {
      current: 'success',
      upcoming: 'info', 
      past: 'neutral'
    };
    return variants[status] || 'neutral';
  };

  return (
    <>
      <Card>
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
                <StatusBadge variant={getStatusVariant(status)}>
                  {statusLabels[status as keyof typeof statusLabels]}
                </StatusBadge>
                <StatusBadge variant="neutral">
                  {plan.session_count} session{plan.session_count !== 1 ? 's' : ''}
                </StatusBadge>
              </div>
            </div>
            <ActionButtons 
              onDelete={() => setShowDeleteConfirm(true)} 
              className="ml-3"
            />
          </div>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Plan"
        message={`Are you sure you want to delete "${plan.name}"? This will also delete all related sessions and exercise sets. This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={fetcher.state === "submitting"}
      />
    </>
  );
}

