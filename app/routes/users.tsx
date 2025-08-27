import { userQueries } from "~/db/queries";
import { useState, useEffect } from "react";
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

export function meta() {
  return [
    { title: "Users - Exercise Tracker" },
    {
      name: "description",
      content: "Manage users and their health information",
    },
  ];
}

const USERS_PER_PAGE = 10;

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadUsers = async () => {
    try {
      const data = await userQueries.getAll();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to load users:', error);
      setUsers([]);
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      await loadUsers();
      setIsLoading(false);
    };
    fetchUsers();
  }, []);

  // Filter users by badminton level and search query
  const filteredUsers = (users || [])
    .filter(
      (user) =>
        selectedLevel === "all" || user.badminton_level === selectedLevel
    )
    .filter((user) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.badminton_level?.toLowerCase().includes(query)
      );
    });

  // Get unique badminton levels for filter
  const levels = [
    "all",
    ...new Set((users || []).map((user) => user.badminton_level ?? "").filter(Boolean)),
  ];

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const startIndex = (currentPage - 1) * USERS_PER_PAGE;
  const currentUsers = filteredUsers.slice(
    startIndex,
    startIndex + USERS_PER_PAGE
  );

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
    setSearchQuery("");
    setCurrentPage(1);
  };

  const formatLevel = (level: string) => {
    if (level === "all") return "All Levels";
    return level.charAt(0).toUpperCase() + level.slice(1);
  };

  return (
    <div className="min-h-screen">
      <ListHeader title="Users" count={filteredUsers.length} itemName="user" />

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
          filterName={
            selectedLevel !== "all" ? formatLevel(selectedLevel) : undefined
          }
        />

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="text-gray-400">Loading users...</div>
          </div>
        ) : (
          <div className="space-y-3">
            {currentUsers.map((user) => (
              <UserCard key={user.id} user={user} onUpdate={loadUsers} />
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

        {filteredUsers.length === 0 && (
          <EmptyState
            icon={
              searchQuery ? (
                <LuSearch className="w-16 h-16 mx-auto" />
              ) : (
                <LuUsers className="w-16 h-16 mx-auto" />
              )
            }
            title={searchQuery ? "No search results" : "No users found"}
            message={
              searchQuery
                ? `No users match "${searchQuery}". Try a different search term.`
                : "No users have been added yet."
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

function UserCard({ user, onUpdate }: { user: User; onUpdate: () => Promise<void> }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      console.log("Attempting to delete user with ID:", user.id);
      await userQueries.delete(user.id);
      console.log("User deleted successfully");
      await onUpdate();
    } catch (error) {
      console.error("Error deleting user:", error);
    } finally {
      setIsSubmitting(false);
    }
    setShowDeleteConfirm(false);
  };

  const formatLevel = (level?: string) => {
    if (!level) return "Not specified";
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
        <div className="flex-1">
          <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent text-lg">
            {user.name}
          </h3>
          <p className="text-sm text-gray-300 mt-1">{user.email}</p>

          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            {user.age && (
              <div>
                <span className="text-gray-400">Age:</span>
                <span className="ml-1 font-medium text-gray-200">
                  {user.age}
                </span>
              </div>
            )}
            {user.weight_kg && (
              <div>
                <span className="text-gray-400">Weight:</span>
                <span className="ml-1 font-medium text-gray-200">
                  {user.weight_kg}kg
                </span>
              </div>
            )}
            {user.height_cm && (
              <div>
                <span className="text-gray-400">Height:</span>
                <span className="ml-1 font-medium text-gray-200">
                  {user.height_cm}cm
                </span>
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
                <span className="ml-1 font-medium text-gray-200">
                  {user.exercise_frequency_per_week}x/week
                </span>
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
      </Card>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete User"
        message={`Are you sure you want to delete "${user.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
        isLoading={isSubmitting}
      />
    </>
  );
}
