import { LuPlay } from "react-icons/lu";

export function PlanSelectionCTA() {
  return (
    <div className="text-center">
      <div className="glass-card p-8 max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-xl border border-indigo-400/30 flex items-center justify-center mx-auto mb-6">
          <LuPlay className="w-8 h-8 text-indigo-300" />
        </div>
        <h2 className="text-2xl font-bold text-gray-100 mb-4">
          Ready to Start Your Fitness Journey?
        </h2>
        <p className="text-gray-400 mb-6">
          Choose from our curated workout plans designed by fitness experts.
          Each plan is tailored to help you achieve your specific goals.
        </p>
      </div>
    </div>
  );
}