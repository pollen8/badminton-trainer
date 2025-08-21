import { LuScale } from "react-icons/lu";

interface WeightEmptyStateProps {
  weightCount: number;
  onAddWeight: () => void;
}

export function WeightEmptyState({ weightCount, onAddWeight }: WeightEmptyStateProps) {
  return (
    <div className="glass-card-light border border-white/20 rounded-xl p-12 text-center">
      <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-xl border border-indigo-400/30 flex items-center justify-center mx-auto mb-4">
        <LuScale className="w-8 h-8 text-indigo-300" />
      </div>
      <h3 className="text-xl font-semibold text-gray-200 mb-2">
        {weightCount === 0 ? "No weight measurements yet" : "Need more data for chart"}
      </h3>
      <p className="text-gray-400 mb-4">
        {weightCount === 0 
          ? "Start tracking your weight progress by adding your first measurement."
          : "Add at least 2 weight measurements to see your progress chart."
        }
      </p>
      <button
        onClick={onAddWeight}
        className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25"
      >
        {weightCount === 0 ? "Add First Weight" : "Add Weight"}
      </button>
    </div>
  );
}