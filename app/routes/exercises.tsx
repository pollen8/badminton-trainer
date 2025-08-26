import { exerciseQueries } from "~/db/queries";
import { useState, useEffect } from "react";
import { LuSearch, LuZap, LuChevronDown } from "react-icons/lu";
import type { Exercise } from "~/db/types";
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

export function meta() {
  return [
    { title: "Exercises - Exercise Tracker" },
    {
      name: "description",
      content: "Browse all exercises in your workout library",
    },
  ];
}

const EXERCISES_PER_PAGE = 6;

export default function Exercises() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadExercises = async () => {
    try {
      const data = await exerciseQueries.getAll();
      setExercises(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load exercises:", error);
      setExercises([]);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    loadExercises();
    setIsLoading(false);
  }, []);

  // Filter exercises by category and search query
  const filteredExercises = (exercises || [])
    .filter(
      (ex) => selectedCategory === "all" || ex.category === selectedCategory
    )
    .filter((ex) => {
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
  const categories = [
    "all",
    ...new Set((exercises || []).map((ex) => ex.category)),
  ];

  // Pagination logic
  const totalPages = Math.ceil(filteredExercises.length / EXERCISES_PER_PAGE);
  const startIndex = (currentPage - 1) * EXERCISES_PER_PAGE;
  const currentExercises = filteredExercises.slice(
    startIndex,
    startIndex + EXERCISES_PER_PAGE
  );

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
    setSearchQuery("");
    setCurrentPage(1);
  };

  const formatCategory = (category: string) => {
    return category
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div className="min-h-screen">
      <ListHeader
        title="Exercises"
        count={filteredExercises.length}
        itemName="exercise"
        createUrl="/exercises/new"
        createLabel="New Exercise"
      />

      <SearchBar
        value={searchQuery}
        onChange={handleSearchChange}
        onClear={clearSearch}
        placeholder="Search exercises..."
      />

      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-3">
          <FilterButtons
            options={categories}
            selected={selectedCategory}
            onChange={handleCategoryChange}
            formatLabel={formatCategory}
          />
        </div>
      </div>

      <main className="px-4 py-4">
        <SearchResults
          searchQuery={searchQuery}
          count={filteredExercises.length}
          itemName="exercise"
          filterName={
            selectedCategory !== "all"
              ? formatCategory(selectedCategory)
              : undefined
          }
        />

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="text-gray-400">Loading exercises...</div>
          </div>
        ) : (
          <div className="space-y-3">
            {currentExercises.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                onUpdate={loadExercises}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-8 mb-6">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        {filteredExercises.length === 0 && (
          <EmptyState
            icon={
              searchQuery ? (
                <LuSearch className="w-16 h-16 mx-auto" />
              ) : (
                <LuZap className="w-16 h-16 mx-auto" />
              )
            }
            title={searchQuery ? "No search results" : "No exercises found"}
            message={
              searchQuery
                ? `No exercises match "${searchQuery}". Try a different search term.`
                : "Try selecting a different category."
            }
            action={
              searchQuery
                ? {
                    label: "Clear search",
                    onClick: clearSearch,
                  }
                : undefined
            }
          />
        )}
      </main>
    </div>
  );
}

function ExerciseCard({
  exercise,
  onUpdate,
}: {
  exercise: Exercise;
  onUpdate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      await exerciseQueries.softDelete(exercise.id);
      setShowDeleteConfirm(false);
      onUpdate();
    } catch (error) {
      console.error("Failed to delete exercise:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCategory = (category: string) => {
    return category
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <>
      <Card>
        <div className="flex-1">
          <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent text-lg hover:from-indigo-100 hover:to-slate-100 transition-all">
            {exercise.name}
          </h3>
          <div className="mt-1">
            <StatusBadge variant="info">
              {formatCategory(exercise.category)}
            </StatusBadge>
          </div>
          {exercise.target_muscles && (
            <p className="text-sm text-gray-300 mt-2">
              <span className="font-medium text-gray-200">Targets:</span>{" "}
              {exercise.target_muscles}
            </p>
          )}
        </div>
        <div className="ml-3 flex items-center gap-2">
          <ActionButtons
            editUrl={`/exercises/${exercise.id}/edit`}
            onDelete={() => setShowDeleteConfirm(true)}
            additionalActions={
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                aria-label={expanded ? "Collapse details" : "Expand details"}
              >
                <LuChevronDown
                  className={`w-5 h-5 text-gray-400 hover:text-gray-300 transition-all ${expanded ? "rotate-180" : ""}`}
                />
              </button>
            }
          />
        </div>

        {expanded && (
          <div className="mt-4 pt-4 border-t border-white/20 space-y-3">
            {exercise.instructions && (
              <div>
                <h4 className="font-medium text-gray-200 text-sm mb-1">
                  Instructions
                </h4>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {exercise.instructions}
                </p>
              </div>
            )}
            {exercise.form_tips && (
              <div>
                <h4 className="font-medium text-gray-200 text-sm mb-1">
                  Form Tips
                </h4>
                <p className="text-sm text-gray-300 leading-relaxed">
                  {exercise.form_tips}
                </p>
              </div>
            )}
          </div>
        )}
      </Card>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Exercise"
        message={`Are you sure you want to delete "${exercise.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={isSubmitting}
      />
    </>
  );
}
