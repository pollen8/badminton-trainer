import type { Route } from "./+types/users";
import { userQueries } from "~/db/queries";
import { useState, useEffect } from "react";
import { useFetcher, useRevalidator } from "react-router";
import { LuUsers, LuSearch } from "react-icons/lu";
import type { User } from "~/db/types";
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

export function loader() {
  const users = userQueries.getAll();
  return { users };
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const userId = formData.get("userId");

  console.log("Users action called with intent:", intent, "userId:", userId);

  if (intent === "delete" && userId) {
    try {
      console.log("Attempting to delete user with ID:", userId);
      userQueries.delete(parseInt(userId as string));
      console.log("User deleted successfully");
      return { success: true };
    } catch (error) {
      console.error("Error deleting user:", error);
      return { error: "Failed to delete user" };
    }
  }

  return { error: "Invalid action" };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Users - Exercise Tracker" },
    { name: "description", content: "Manage users and their health information" },
  ];
}

const USERS_PER_PAGE = 10;

export default function Users({ loaderData }: Route.ComponentProps) {
  const { users } = loaderData;
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter users by badminton level and search query
  const filteredUsers = users
    .filter(user => selectedLevel === 'all' || user.badminton_level === selectedLevel)
    .filter(user => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.badminton_level?.toLowerCase().includes(query)
      );
    });

  // Get unique badminton levels for filter
  const levels = ['all', ...new Set(users.map(user => user.badminton_level).filter(Boolean))];

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const startIndex = (currentPage - 1) * USERS_PER_PAGE;
  const currentUsers = filteredUsers.slice(startIndex, startIndex + USERS_PER_PAGE);

  // Reset to page 1 when level or search changes
  const handleLevelChange = (level: string) => {
    setSelectedLevel(level);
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

  const formatLevel = (level: string) => {
    if (level === 'all') return 'All Levels';
    return level.charAt(0).toUpperCase() + level.slice(1);
  };

  return (
    <div className="min-h-screen">
      <ListHeader
        title="Users"
        count={filteredUsers.length}
        itemName="user"
      />

      <SearchBar
        value={searchQuery}
        onChange={handleSearchChange}
        onClear={clearSearch}
        placeholder="Search users..."
      />

      <div className="glass-card border-b border-white/10">
        <div className="px-4 py-3">
          <FilterButtons
            options={levels}
            selected={selectedLevel}
            onChange={handleLevelChange}
            formatLabel={formatLevel}
          />
        </div>
      </div>

      <main className="px-4 py-4">
        <SearchResults
          searchQuery={searchQuery}
          count={filteredUsers.length}
          itemName="user"
          filterName={selectedLevel !== 'all' ? formatLevel(selectedLevel) : undefined}
        />

        <div className="space-y-3">
          {currentUsers.map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-8 mb-6">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        {filteredUsers.length === 0 && (
          <EmptyState
            icon={
              searchQuery ? (
                <LuSearch className="w-16 h-16 mx-auto" />
              ) : (
                <LuUsers className="w-16 h-16 mx-auto" />
              )
            }
            title={searchQuery ? 'No search results' : 'No users found'}
            message={
              searchQuery
                ? `No users match "${searchQuery}". Try a different search term.`
                : 'No users have been added yet.'
            }
            action={
              searchQuery
                ? {
                    label: 'Clear search',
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

function UserCard({ user }: { user: User }) {
  const fetcher = useFetcher();
  const revalidator = useRevalidator();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const handleDelete = () => {
    fetcher.submit(
      { intent: "delete", userId: user.id.toString() },
      { method: "post" }
    );
    setShowDeleteConfirm(false);
  };

  useEffect(() => {
    if (fetcher.data?.success && fetcher.state === "idle") {
      revalidator.revalidate();
    }
  }, [fetcher.data?.success, fetcher.state, revalidator]);

  const formatLevel = (level?: string) => {
    if (!level) return 'Not specified';
    return level.charAt(0).toUpperCase() + level.slice(1);
  };

  const calculateBMI = (weight?: number, height?: number) => {
    if (!weight || !height) return null;
    const heightInMeters = height / 100;
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const bmi = calculateBMI(user.weight_kg, user.height_cm);

  return (
    <>
      <Card>
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent text-lg">
                {user.name}
              </h3>
              <p className="text-sm text-gray-300 mt-1">{user.email}</p>
              
              <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                {user.age && (
                  <div>
                    <span className="text-gray-400">Age:</span>
                    <span className="ml-1 font-medium text-gray-200">{user.age}</span>
                  </div>
                )}
                {user.weight_kg && (
                  <div>
                    <span className="text-gray-400">Weight:</span>
                    <span className="ml-1 font-medium text-gray-200">{user.weight_kg}kg</span>
                  </div>
                )}
                {user.height_cm && (
                  <div>
                    <span className="text-gray-400">Height:</span>
                    <span className="ml-1 font-medium text-gray-200">{user.height_cm}cm</span>
                  </div>
                )}
                {bmi && (
                  <div>
                    <span className="text-gray-400">BMI:</span>
                    <span className="ml-1 font-medium text-gray-200">{bmi}</span>
                  </div>
                )}
                {user.exercise_frequency_per_week && (
                  <div>
                    <span className="text-gray-400">Exercise:</span>
                    <span className="ml-1 font-medium text-gray-200">{user.exercise_frequency_per_week}x/week</span>
                  </div>
                )}
              </div>

              <div className="mt-3">
                <StatusBadge variant="info">
                  Badminton: {formatLevel(user.badminton_level)}
                </StatusBadge>
              </div>
            </div>
            <div className="ml-3">
              <ActionButtons
                editUrl={`/users/${user.id}/edit`}
                onDelete={() => setShowDeleteConfirm(true)}
              />
            </div>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete User"
        message={`Are you sure you want to delete "${user.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={fetcher.state === "submitting"}
      />
    </>
  );
}