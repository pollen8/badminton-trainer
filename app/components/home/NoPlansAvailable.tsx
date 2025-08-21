import { Link } from "react-router";

export function NoPlansAvailable() {
  return (
    <div className="text-center">
      <div className="glass-card p-8 max-w-md mx-auto">
        <h3 className="text-lg font-semibold text-gray-200 mb-4">
          No Plans Available
        </h3>
        <p className="text-gray-400 mb-6">
          There are no published workout plans available at the moment.
          Check back later or contact support.
        </p>
        <Link
          to="/plans"
          className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300"
        >
          View All Plans
        </Link>
      </div>
    </div>
  );
}