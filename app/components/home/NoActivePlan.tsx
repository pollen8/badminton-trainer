import { Link } from "react-router";

export function NoActivePlan() {
  return (
    <div className="text-center py-12">
      <div className="glass-card p-8 max-w-md mx-auto">
        <h2 className="text-xl font-semibold text-gray-200 mb-4">
          No Active Plan
        </h2>
        <p className="text-gray-400 mb-6">
          Choose a workout plan to get started with your fitness journey.
        </p>
        <Link
          to="/plans"
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25"
        >
          Browse Plans
        </Link>
      </div>
    </div>
  );
}