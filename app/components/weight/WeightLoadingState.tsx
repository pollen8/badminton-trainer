import { LuScale } from "react-icons/lu";

export function WeightLoadingState() {
  return (
    <div className="glass-card-light border border-white/20 rounded-xl p-12 text-center">
      <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-xl border border-indigo-400/30 flex items-center justify-center mx-auto mb-4 animate-pulse">
        <LuScale className="w-8 h-8 text-indigo-300 animate-bounce" />
      </div>
      <h3 className="text-xl font-semibold text-gray-200 mb-2">Loading your weight data...</h3>
      <div className="flex items-center justify-center gap-2">
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
      </div>
    </div>
  );
}