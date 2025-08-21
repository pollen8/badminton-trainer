import { LuScale, LuActivity } from "react-icons/lu";

import type { UserWeight } from "~/db/types";

interface CurrentWeightCardProps {
  latestWeight: UserWeight | null;
  latestBMI: number | null;
  showBMI: boolean;
  getBMICategory: (bmi: number) => { label: string; color: string };
}

export function CurrentWeightCard({ latestWeight, latestBMI, showBMI, getBMICategory }: CurrentWeightCardProps) {
  return (
    <div className="glass-card-light border border-white/20 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-200">
          {showBMI ? 'Current BMI' : 'Current Weight'}
        </h3>
        {showBMI ? <LuActivity className="w-5 h-5 text-indigo-300" /> : <LuScale className="w-5 h-5 text-indigo-300" />}
      </div>
      <div className="space-y-2">
        <div className="text-3xl font-bold text-white">
          {showBMI 
            ? (latestBMI ? latestBMI.toFixed(1) : "No data")
            : (latestWeight ? `${latestWeight.weight_kg} kg` : "No data")
          }
        </div>
        {showBMI && latestBMI && (
          <div className={`text-sm font-medium ${getBMICategory(latestBMI).color}`}>
            {getBMICategory(latestBMI).label}
          </div>
        )}
        {latestWeight && (
          <div className="text-sm text-gray-400">
            Recorded {new Date(latestWeight.recorded_at).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
}