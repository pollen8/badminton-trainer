import type { Route } from "./+types/workouts";
import { workoutQueries } from "~/db/queries";
import { useState } from "react";
import { Form, useFetcher } from "react-router";

export function loader() {
  const workouts = workoutQueries.getWithSessionCount();
  return { workouts };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const workoutId = formData.get("workoutId");

  if (intent === "delete" && workoutId) {
    try {
      workoutQueries.softDelete(parseInt(workoutId as string));
      return { success: true };
    } catch (error) {
      return { error: "Failed to delete workout" };
    }
  }

  return { error: "Invalid action" };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Workouts - Exercise Tracker" },
    { name: "description", content: "View and manage your workout plans" },
  ];
}

const WORKOUTS_PER_PAGE = 6;

export default function Workouts({ loaderData }: Route.ComponentProps) {
  const { workouts } = loaderData;
  const [currentPage, setCurrentPage] = useState(1);
  const [timeFilter, setTimeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter workouts by time period and search query
  const filteredWorkouts = workouts
    .filter((workout: any) => {
      if (timeFilter === 'current') {
        const now = new Date();
        const weekStart = new Date(workout.week_start_date);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        return now >= weekStart && now <= weekEnd;
      }
      if (timeFilter === 'upcoming') {
        const now = new Date();
        const weekStart = new Date(workout.week_start_date);
        return weekStart > now;
      }
      if (timeFilter === 'past') {
        const now = new Date();
        const weekStart = new Date(workout.week_start_date);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        return weekEnd < now;
      }
      return true;
    })
    .filter((workout: any) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        workout.name.toLowerCase().includes(query) ||
        workout.description?.toLowerCase().includes(query)
      );
    });

  // Get unique time periods for filter
  const timePeriods = ['all', 'current', 'upcoming', 'past'];

  // Pagination logic
  const totalPages = Math.ceil(filteredWorkouts.length / WORKOUTS_PER_PAGE);
  const startIndex = (currentPage - 1) * WORKOUTS_PER_PAGE;
  const currentWorkouts = filteredWorkouts.slice(startIndex, startIndex + WORKOUTS_PER_PAGE);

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
      'all': 'All Workouts',
      'current': 'Current Week',
      'upcoming': 'Upcoming',
      'past': 'Past Workouts'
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

  const getWorkoutStatus = (startDate: string) => {
    const now = new Date();
    const weekStart = new Date(startDate);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    if (now >= weekStart && now <= weekEnd) return 'current';
    if (weekStart > now) return 'upcoming';
    return 'past';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Workouts</h1>
              <p className="text-sm text-gray-600 mt-1">
                {filteredWorkouts.length} workout{filteredWorkouts.length !== 1 ? 's' : ''} available
              </p>
            </div>
            <a
              href="/workouts/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">New Workout</span>
              <span className="sm:hidden">New</span>
            </a>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-3">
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
              className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg text-base placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search workouts..."
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                aria-label="Clear search"
              >
                <svg className="h-5 w-5 text-gray-400 hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Time Filter */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-4 py-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {timePeriods.map(period => (
              <button
                key={period}
                onClick={() => handleTimeFilterChange(period)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  timeFilter === period
                    ? 'bg-blue-100 text-blue-700 border-2 border-blue-200'
                    : 'bg-gray-100 text-gray-700 border-2 border-transparent hover:bg-gray-200'
                }`}
              >
                {formatTimePeriod(period)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Workouts List */}
      <main className="px-4 py-4">
        <div className="space-y-3">
          {currentWorkouts.map((workout: any) => (
            <WorkoutCard key={workout.id} workout={workout} />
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
        {filteredWorkouts.length === 0 && (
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
              {searchQuery ? 'No search results' : 'No workouts found'}
            </h3>
            <p className="text-gray-600">
              {searchQuery 
                ? `No workouts match "${searchQuery}". Try a different search term.`
                : 'Create your first workout plan to get started.'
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
        {searchQuery && filteredWorkouts.length > 0 && (
          <div className="mb-4 px-1">
            <p className="text-sm text-gray-600">
              Found {filteredWorkouts.length} workout{filteredWorkouts.length !== 1 ? 's' : ''} matching "{searchQuery}"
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

function WorkoutCard({ workout }: { workout: any }) {
  const [expanded, setExpanded] = useState(false);
  const fetcher = useFetcher();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const handleDelete = () => {
    fetcher.submit(
      { intent: "delete", workoutId: workout.id.toString() },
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

  const getWorkoutStatus = (startDate: string) => {
    const now = new Date();
    const weekStart = new Date(startDate);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    if (now >= weekStart && now <= weekEnd) return 'current';
    if (weekStart > now) return 'upcoming';
    return 'past';
  };

  const status = getWorkoutStatus(workout.week_start_date);
  const statusColors = {
    current: 'bg-green-100 text-green-800',
    upcoming: 'bg-blue-100 text-blue-800',
    past: 'bg-gray-100 text-gray-800'
  };

  const statusLabels = {
    current: 'Current Week',
    upcoming: 'Upcoming',
    past: 'Past'
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-gray-900 text-lg">{workout.name}</h3>
              {status === 'current' && (
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mb-2">
              <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${statusColors[status as keyof typeof statusColors]}`}>
                {statusLabels[status as keyof typeof statusLabels]}
              </span>
              <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                {workout.session_count} session{workout.session_count !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="text-sm text-gray-600 space-y-1">
              <div className="flex justify-between">
                <span>Week:</span>
                <span className="font-medium">
                  {formatDate(workout.week_start_date)} - {getWeekEndDate(workout.week_start_date)}
                </span>
              </div>
              {workout.created_at && (
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span className="font-medium">{formatDate(workout.created_at)}</span>
                </div>
              )}
            </div>
          </div>
          <div className="ml-3 flex items-center gap-2">
            <a
              href={`/workouts/${workout.id}/edit`}
              className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600"
              aria-label="Edit workout"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </a>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600"
              aria-label="Delete workout"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
              aria-label={expanded ? "Collapse details" : "Expand details"}
            >
              <svg 
                className={`w-5 h-5 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>

        {expanded && (
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
            {workout.description && (
              <div>
                <h4 className="font-medium text-gray-900 text-sm mb-1">Description</h4>
                <p className="text-sm text-gray-600 leading-relaxed">{workout.description}</p>
              </div>
            )}
            <div>
              <h4 className="font-medium text-gray-900 text-sm mb-2">Quick Actions</h4>
              <div className="flex gap-2">
                <a
                  href={`/workout-sessions?workout_id=${workout.id}`}
                  className="inline-flex items-center px-3 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded-full hover:bg-blue-100"
                >
                  View Sessions
                </a>
                <a
                  href={`/exercise-sets?workout_id=${workout.id}`}
                  className="inline-flex items-center px-3 py-1 text-xs font-medium text-green-600 bg-green-50 rounded-full hover:bg-green-100"
                >
                  View Sets
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Workout</h3>
              <p className="text-gray-600 mb-4">
                Are you sure you want to delete "{workout.name}"? This will also delete all related sessions and exercise sets. This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={fetcher.state === "submitting"}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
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