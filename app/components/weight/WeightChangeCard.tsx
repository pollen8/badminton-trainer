import { LuTrendingUp } from "react-icons/lu";

import type { UserWeight } from "~/db/types";

interface WeightChangeCardProps {
  previousWeight: UserWeight | null;
  previousBMI: number | null;
  weightChange: number;
  bmiChange: number;
  showBMI: boolean;
}

export function WeightChangeCard({ previousWeight, previousBMI, weightChange, bmiChange, showBMI }: WeightChangeCardProps) {
  const changeValue = showBMI ? bmiChange : weightChange;
  const hasData = showBMI ? previousBMI : previousWeight;

  return (
    <div className="glass-card-light border border-white/20 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-200">Recent Change</h3>
        <LuTrendingUp className="w-5 h-5 text-indigo-300" />
      </div>
      <div className="space-y-2">
        <div className={`text-3xl font-bold ${
          changeValue > 0 ? 'text-red-400' : 
          changeValue < 0 ? 'text-green-400' : 
          'text-gray-300'
        }`}>
          {hasData 
            ? showBMI 
              ? `${bmiChange >= 0 ? '+' : ''}${bmiChange.toFixed(2)}`
              : `${weightChange >= 0 ? '+' : ''}${weightChange.toFixed(1)} kg`
            : "No data"
          }
        </div>
        {hasData && (
          <div className="text-sm text-gray-400">
            vs previous measurement
          </div>
        )}
      </div>
    </div>
  );
}