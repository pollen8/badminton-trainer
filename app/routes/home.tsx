import type { Route } from "./+types/home";
import {
  userQueries,
  userPlanQueries,
  sessionQueries,
  planQueries,
} from "~/db/queries";
import { useUser } from "@clerk/react-router";
import { Link } from "react-router";

import { LuCalendar, LuTrendingUp } from "react-icons/lu";
import { UpcomingSession } from "~/components/home/UpcomingSession";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dashboard - Exercise Tracker" },
    { name: "description", content: "Your fitness dashboard" },
  ];
}

export async function loader(args: Route.LoaderArgs) {
  const { getAuth } = await import("@clerk/react-router/ssr.server");
  const auth = await getAuth(args);

  if (!auth?.userId) {
    return {
      user: null,
      userData: null,
      userPlans: [],
      currentPlan: null,
      upcomingSessions: [],
    };
  }

  try {
    const userData = userQueries.getByClerkId(auth.userId);
    const userPlans = userData ? userPlanQueries.getByUserId(auth.userId) : [];
    const currentPlan = userData?.current_plan_id
      ? planQueries.getById(userData.current_plan_id)
      : null;
    const upcomingSessions = currentPlan
      ? sessionQueries.getByPlanId(currentPlan.id).slice(0, 3)
      : [];

    return {
      user: auth,
      userData,
      userPlans,
      currentPlan,
      upcomingSessions,
    };
  } catch (error) {
    console.error("Error loading home data:", error);
    return {
      user: auth,
      userData: null,
      userPlans: [],
      currentPlan: null,
      upcomingSessions: [],
    };
  }
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { user: clientUser } = useUser();
  const { user, userData, userPlans, currentPlan, upcomingSessions } =
    loaderData;

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-200 mb-4">
            Please sign in to continue
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
      <main className="px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Welcome Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent mb-2">
              Welcome back, {userData?.name || clientUser?.firstName}!
            </h1>
            <p className="text-gray-400">Ready to crush your fitness goals?</p>
          </div>

          {/* Upcoming Sessions */}
          {upcomingSessions.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-200">
                  Upcoming Sessions
                </h2>
                <Link
                  to="/calendar"
                  className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
                >
                  View calendar
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcomingSessions.map((session, index) => (
                  <UpcomingSession
                    key={session.id}
                    session={session}
                    index={index}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Current Plan Section */}
          {currentPlan ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Current Plan Card */}
              <div className="lg:col-span-2">
                <div className="glass-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-200">
                      Current Plan
                    </h2>
                    <Link
                      to={`/plans/${currentPlan.id}`}
                      className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
                    >
                      View Details
                    </Link>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
                        {currentPlan.name}
                      </h3>
                      {currentPlan.description && (
                        <p className="text-gray-400 mt-2">
                          {currentPlan.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-6 text-sm text-gray-400">
                      <div className="flex items-center space-x-2">
                        <LuCalendar className="w-4 h-4" />
                        <span>
                          Started{" "}
                          {new Date(
                            userPlans[0]?.start_date || ""
                          ).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <LuTrendingUp className="w-4 h-4" />
                        <span>
                          {userPlans[0]?.status === "completed"
                            ? "Completed"
                            : "In Progress"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-4">
                <div className="glass-card p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-indigo-300">
                      {upcomingSessions.length}
                    </div>
                    <div className="text-sm text-gray-400">
                      Sessions Available
                    </div>
                  </div>
                </div>
                <div className="glass-card p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-300">
                      {userData?.exercise_frequency_per_week || 0}
                    </div>
                    <div className="text-sm text-gray-400">Weekly Goal</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* No Current Plan */
            <div className="text-center py-12">
              <div className="glass-card p-8 max-w-md mx-auto">
                <h2 className="text-xl font-semibold text-gray-200 mb-4">
                  No Active Plan
                </h2>
                <p className="text-gray-400 mb-6">
                  Choose a workout plan to get started with your fitness
                  journey.
                </p>
                <Link
                  to="/plans"
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25"
                >
                  Browse Plans
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
