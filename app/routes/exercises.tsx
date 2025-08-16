import type { Route } from "./+types/exercises";
import { exerciseQueries } from "~/db/queries";
import { useState } from "react";
import { Form, useFetcher } from "react-router";
import type { Exercise } from "~/db/types";

export function loader() {
  const exercises = exerciseQueries.getAll();
  return { exercises };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const exerciseId = formData.get("exerciseId");

  if (intent === "delete" && exerciseId) {
    try {
      exerciseQueries.softDelete(parseInt(exerciseId as string));
      return { success: true };
    } catch (error) {
      return { error: "Failed to delete exercise" };
    }
  }

  return { error: "Invalid action" };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Exercises - Exercise Tracker" },
    { name: "description", content: "Browse all exercises in your workout library" },
  ];
}

const EXERCISES_PER_PAGE = 6;

export default function Exercises({ loaderData }: Route.ComponentProps) {
  const { exercises } = loaderData;
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter exercises by category and search query
  const filteredExercises = exercises
    .filter(ex => selectedCategory === 'all' || ex.category === selectedCategory)
    .filter(ex => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        ex.name.toLowerCase().includes(query) ||
        ex.category.toLowerCase().includes(query) ||
        ex.target_muscles?.toLowerCase().includes(query) ||
        ex.instructions?.toLowerCase().includes(query) ||
        ex.form_tips?.toLowerCase().includes(query)
      );
    });

  // Get unique categories for filter
  const categories = ['all', ...new Set(exercises.map(ex => ex.category))];

  // Pagination logic
  const totalPages = Math.ceil(filteredExercises.length / EXERCISES_PER_PAGE);
  const startIndex = (currentPage - 1) * EXERCISES_PER_PAGE;
  const currentExercises = filteredExercises.slice(startIndex, startIndex + EXERCISES_PER_PAGE);

  // Reset to page 1 when category or search changes
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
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

  const formatCategory = (category: string) => {
    return category.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Exercises</h1>
              <p className="text-sm text-gray-300 mt-1">
                {filteredExercises.length} exercise{filteredExercises.length !== 1 ? 's' : ''} available
              </p>
            </div>
            <a
              href="/exercises/new"
              className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-transparent transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">New Exercise</span>
              <span className="sm:hidden">New</span>
            </a>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="glass-card border-b border-white/10">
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
              className="block w-full pl-10 pr-10 py-3 bg-white/10 border border-white/20 rounded-lg text-base placeholder-gray-400 text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
              placeholder="Search exercises..."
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

      {/* Category Filter */}
      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-indigo-500/30 to-slate-500/30 text-indigo-200 border-2 border-indigo-400/50 shadow-lg'
                    : 'bg-white/10 text-gray-300 border-2 border-transparent hover:bg-white/20 hover:text-white'
                }`}
              >
                {formatCategory(category)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Exercise List */}
      <main className="px-4 py-4">
        <div className="space-y-3">
          {currentExercises.map((exercise) => (
            <ExerciseCard key={exercise.id} exercise={exercise} />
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
        {filteredExercises.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              {searchQuery ? (
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              ) : (
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              )}
            </div>
            <h3 className="text-lg font-medium text-gray-100 mb-1">
              {searchQuery ? 'No search results' : 'No exercises found'}
            </h3>
            <p className="text-gray-300">
              {searchQuery 
                ? `No exercises match "${searchQuery}". Try a different search term.`
                : 'Try selecting a different category.'
              }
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
        {searchQuery && filteredExercises.length > 0 && (
          <div className="mb-4 px-1">
            <p className="text-sm text-gray-300">
              Found {filteredExercises.length} exercise{filteredExercises.length !== 1 ? 's' : ''} matching "{searchQuery}"
              {selectedCategory !== 'all' && (
                <span> in {formatCategory(selectedCategory)}</span>
              )}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const [expanded, setExpanded] = useState(false);
  const fetcher = useFetcher();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const handleDelete = () => {
    fetcher.submit(
      { intent: "delete", exerciseId: exercise.id.toString() },
      { method: "post" }
    );
    setShowDeleteConfirm(false);
  };

  return (
    <div className="glass-card-light rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent text-lg hover:from-indigo-100 hover:to-slate-100 transition-all">{exercise.name}</h3>
            <div className="mt-1">
              <span className="inline-block px-2 py-1 bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 text-xs font-medium rounded-full border border-indigo-400/30">
                {exercise.category.split('_').map(word => 
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </span>
            </div>
            {exercise.target_muscles && (
              <p className="text-sm text-gray-300 mt-2">
                <span className="font-medium text-gray-200">Targets:</span> {exercise.target_muscles}
              </p>
            )}
          </div>
          <div className="ml-3 flex items-center gap-2">
            <a
              href={`/exercises/${exercise.id}/edit`}
              className="p-2 hover:bg-indigo-500/20 rounded-lg transition-colors text-indigo-400 hover:text-indigo-300"
              aria-label="Edit exercise"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </a>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
              aria-label="Delete exercise"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              aria-label={expanded ? "Collapse details" : "Expand details"}
            >
              <svg 
                className={`w-5 h-5 text-gray-400 hover:text-gray-300 transition-all ${expanded ? 'rotate-180' : ''}`}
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
          <div className="mt-4 pt-4 border-t border-white/20 space-y-3">
            {exercise.instructions && (
              <div>
                <h4 className="font-medium text-gray-200 text-sm mb-1">Instructions</h4>
                <p className="text-sm text-gray-300 leading-relaxed">{exercise.instructions}</p>
              </div>
            )}
            {exercise.form_tips && (
              <div>
                <h4 className="font-medium text-gray-200 text-sm mb-1">Form Tips</h4>
                <p className="text-sm text-gray-300 leading-relaxed">{exercise.form_tips}</p>
              </div>
            )}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="glass-card rounded-lg p-6 max-w-sm w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-100 mb-2">Delete Exercise</h3>
              <p className="text-gray-300 mb-4">
                Are you sure you want to delete "{exercise.name}"? This action cannot be undone.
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
        className="p-2 rounded-lg border border-white/30 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-300"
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
              ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white border-indigo-500 shadow-lg'
              : page === '...'
              ? 'border-transparent cursor-default text-gray-400'
              : 'border-white/30 text-gray-300 hover:bg-white/10 hover:text-white'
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
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}