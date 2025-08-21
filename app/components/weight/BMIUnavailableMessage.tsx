import { LuActivity } from "react-icons/lu";

export function BMIUnavailableMessage() {
  return (
    <div className="glass-card-light border border-yellow-400/30 rounded-xl p-6 bg-yellow-500/5">
      <div className="flex items-center gap-3 mb-4">
        <LuActivity className="w-5 h-5 text-yellow-400" />
        <h3 className="text-lg font-semibold text-yellow-200">BMI Chart Unavailable</h3>
      </div>
      <p className="text-gray-300 text-sm">
        To view your BMI progress chart, please add your height in the onboarding or profile settings.
      </p>
    </div>
  );
}