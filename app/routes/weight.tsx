import type { Route } from "./+types/weight";
import { useUser } from "@clerk/react-router";
import { useState, useEffect } from "react";
import { LuScale, LuTrendingUp, LuPlus } from "react-icons/lu";
import { MeasurementSlider } from "~/components/MeasurementSlider";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Weight Tracking - Exercise Tracker" },
    { name: "description", content: "Track your weight progress over time" },
  ];
}

interface WeightEntry {
  id: string;
  weight_kg: number;
  recorded_at: string;
}

export default function Weight() {
  const { user } = useUser();
  const [showAddForm, setShowAddForm] = useState(false);
  const [weight, setWeight] = useState(70);
  const [weightHistory, setWeightHistory] = useState<WeightEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Load weight history from localStorage on mount
  useEffect(() => {
    if (user?.id) {
      const saved = localStorage.getItem(`weight-history-${user.id}`);
      if (saved) {
        try {
          setWeightHistory(JSON.parse(saved));
        } catch (error) {
          console.error('Error loading saved weight history:', error);
        }
      }
    }
  }, [user?.id]);

  const saveWeightEntry = () => {
    if (!user?.id) return;
    
    setIsLoading(true);
    
    const newEntry: WeightEntry = {
      id: Date.now().toString(),
      weight_kg: weight,
      recorded_at: new Date().toISOString(),
    };
    
    const updatedHistory = [newEntry, ...weightHistory];
    setWeightHistory(updatedHistory);
    
    // Save to localStorage
    localStorage.setItem(`weight-history-${user.id}`, JSON.stringify(updatedHistory));
    
    setShowAddForm(false);
    setIsLoading(false);
  };

  // Calculate stats
  const latestWeight = weightHistory[0];
  const previousWeight = weightHistory[1];
  const weightChange = latestWeight && previousWeight 
    ? latestWeight.weight_kg - previousWeight.weight_kg 
    : 0;

  // Create chart data
  const chartData = weightHistory
    .slice(0, 20) // Show last 20 entries
    .reverse() // Chronological order for chart
    .map((entry, index) => ({
      x: index,
      y: entry.weight_kg,
      date: entry.recorded_at,
      id: entry.id
    }));

  // Create SVG path for weight chart
  const createPath = (data: typeof chartData) => {
    if (data.length < 2) return "";
    
    const width = 320;
    const height = 160;
    const padding = 20;
    
    const minWeight = Math.min(...data.map(d => d.y)) - 2;
    const maxWeight = Math.max(...data.map(d => d.y)) + 2;
    const weightRange = maxWeight - minWeight || 1;
    
    const xScale = (width - 2 * padding) / (data.length - 1);
    const yScale = (height - 2 * padding) / weightRange;
    
    return data.map((point, index) => {
      const x = padding + index * xScale;
      const y = height - padding - (point.y - minWeight) * yScale;
      return index === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
    }).join(' ');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-xl border border-indigo-400/30 flex items-center justify-center">
                <LuScale className="w-6 h-6 text-indigo-300" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
                  Weight Tracking
                </h1>
                <p className="text-gray-400">Monitor your weight progress over time</p>
              </div>
            </div>
            
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 flex items-center space-x-2"
            >
              <LuPlus className="w-5 h-5" />
              <span>Add Weight</span>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Current Weight */}
            <div className="glass-card-light border border-white/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-200">Current Weight</h3>
                <LuScale className="w-5 h-5 text-indigo-300" />
              </div>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-white">
                  {latestWeight ? `${latestWeight.weight_kg} kg` : "No data"}
                </div>
                {latestWeight && (
                  <div className="text-sm text-gray-400">
                    Recorded {new Date(latestWeight.recorded_at).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>

            {/* Weight Change */}
            <div className="glass-card-light border border-white/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-200">Recent Change</h3>
                <LuTrendingUp className="w-5 h-5 text-indigo-300" />
              </div>
              <div className="space-y-2">
                <div className={`text-3xl font-bold ${
                  weightChange > 0 ? 'text-red-400' : 
                  weightChange < 0 ? 'text-green-400' : 
                  'text-gray-300'
                }`}>
                  {previousWeight ? `${weightChange >= 0 ? '+' : ''}${weightChange.toFixed(1)} kg` : "No data"}
                </div>
                {previousWeight && (
                  <div className="text-sm text-gray-400">
                    vs previous measurement
                  </div>
                )}
              </div>
            </div>

            {/* Total Measurements */}
            <div className="glass-card-light border border-white/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-200">Measurements</h3>
                <div className="w-5 h-5 bg-indigo-300 rounded-full flex items-center justify-center text-xs font-bold text-indigo-900">
                  #
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-white">
                  {weightHistory.length}
                </div>
                <div className="text-sm text-gray-400">
                  Total entries
                </div>
              </div>
            </div>
          </div>

          {/* Weight Chart */}
          {chartData.length >= 2 && (
            <div className="glass-card-light border border-white/20 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-200">Weight Progress</h3>
              </div>
              
              <div className="flex justify-center">
                <div className="relative">
                  <svg width="320" height="160" className="overflow-visible">
                    {/* Gradients */}
                    <defs>
                      <linearGradient id="weightGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="rgb(99 102 241)" />
                        <stop offset="50%" stopColor="rgb(139 92 246)" />
                        <stop offset="100%" stopColor="rgb(168 85 247)" />
                      </linearGradient>
                      <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="rgba(99, 102, 241, 0.3)" />
                        <stop offset="100%" stopColor="rgba(99, 102, 241, 0.05)" />
                      </linearGradient>
                    </defs>
                    
                    {/* Area under curve */}
                    <path
                      d={`${createPath(chartData)} L 300 140 L 20 140 Z`}
                      fill="url(#areaGradient)"
                    />
                    
                    {/* Main line */}
                    <path
                      d={createPath(chartData)}
                      fill="none"
                      stroke="url(#weightGradient)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      style={{
                        filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.5))'
                      }}
                    />
                    
                    {/* Data points */}
                    {chartData.map((point, index) => {
                      const width = 320;
                      const height = 160;
                      const padding = 20;
                      const minWeight = Math.min(...chartData.map(d => d.y)) - 2;
                      const maxWeight = Math.max(...chartData.map(d => d.y)) + 2;
                      const weightRange = maxWeight - minWeight || 1;
                      const xScale = (width - 2 * padding) / (chartData.length - 1);
                      const yScale = (height - 2 * padding) / weightRange;
                      
                      const x = padding + index * xScale;
                      const y = height - padding - (point.y - minWeight) * yScale;
                      
                      return (
                        <circle
                          key={point.id}
                          cx={x}
                          cy={y}
                          r="4"
                          fill="white"
                          stroke="url(#weightGradient)"
                          strokeWidth="2"
                          className="hover:r-6 transition-all cursor-pointer"
                        />
                      );
                    })}
                  </svg>
                  
                  {/* Chart labels */}
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>{chartData.length > 0 ? new Date(chartData[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</span>
                    <span>{chartData.length > 0 ? new Date(chartData[chartData.length - 1].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Add Weight Modal */}
          {showAddForm && (
            <>
              {/* Modal Backdrop */}
              <div 
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setShowAddForm(false)}
              >
                {/* Modal Content */}
                <div 
                  className="bg-gradient-to-br from-slate-800/95 to-indigo-900/95 backdrop-blur-xl border border-white/20 rounded-2xl p-8 w-full max-w-md shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-xl border border-indigo-400/30 flex items-center justify-center">
                        <LuScale className="w-5 h-5 text-indigo-300" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-100">Add Weight</h3>
                    </div>
                    <button
                      onClick={() => setShowAddForm(false)}
                      className="w-8 h-8 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors flex items-center justify-center"
                    >
                      ✕
                    </button>
                  </div>
                  
                  {/* Weight Slider */}
                  <div className="mb-8">
                    <MeasurementSlider
                      value={weight}
                      onChange={setWeight}
                      type="weight"
                    />
                  </div>
                  
                  {/* Modal Actions */}
                  <div className="flex justify-end space-x-4">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-6 py-3 text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={saveWeightEntry}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 flex items-center space-x-2"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <LuScale className="w-4 h-4" />
                          <span>Save Weight</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}


          {/* Empty State */}
          {weightHistory.length === 0 && (
            <div className="glass-card-light border border-white/20 rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-xl border border-indigo-400/30 flex items-center justify-center mx-auto mb-4">
                <LuScale className="w-8 h-8 text-indigo-300" />
              </div>
              <h3 className="text-xl font-semibold text-gray-200 mb-2">No weight measurements yet</h3>
              <p className="text-gray-400 mb-4">Start tracking your weight progress by adding your first measurement.</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25"
              >
                Add First Weight
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}