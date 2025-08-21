export function MeasurementsCountCard({ count }: { count: number }) {
  return (
    <div className="glass-card-light border border-white/20 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-200">Measurements</h3>
        <div className="w-5 h-5 bg-indigo-300 rounded-full flex items-center justify-center text-xs font-bold text-indigo-900">
          #
        </div>
      </div>
      <div className="space-y-2">
        <div className="text-3xl font-bold text-white">
          {count}
        </div>
        <div className="text-sm text-gray-400">
          Total entries
        </div>
      </div>
    </div>
  );
}