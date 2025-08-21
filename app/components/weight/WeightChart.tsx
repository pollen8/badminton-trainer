import { useState } from "react";
import { LuActivity } from "react-icons/lu";

import type { UserWeight } from "~/db/types";

interface WeightChartProps {
  weightHistory: UserWeight[];
  userHeight: number | null;
  showBMI: boolean;
  onToggleBMI: (showBMI: boolean) => void;
}

export function WeightChart({ weightHistory, userHeight, showBMI, onToggleBMI }: WeightChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; weight: number; date: string } | null>(null);

  // BMI calculation helper
  const calculateBMI = (weightKg: number, heightCm: number): number => {
    const heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
  };

  // Create chart data
  const weightChartData = weightHistory
    .slice(0, 20) // Show last 20 entries
    .reverse() // Chronological order for chart
    .map((entry, index) => ({
      x: index,
      y: entry.weight_kg,
      date: entry.recorded_at,
      id: entry.id.toString()
    }));

  // Create BMI chart data (only if height is available)
  const bmiChartData = userHeight ? weightHistory
    .slice(0, 20)
    .reverse()
    .map((entry, index) => ({
      x: index,
      y: calculateBMI(entry.weight_kg, userHeight),
      date: entry.recorded_at,
      id: entry.id.toString()
    })) : [];

  // Use appropriate data based on current view
  const chartData = showBMI ? bmiChartData : weightChartData;

  // Create SVG path for weight chart
  const createPath = (data: typeof chartData) => {
    if (data.length < 2) return "";
    
    const width = 400;
    const height = 200;
    const padding = 60;
    
    const minWeight = Math.min(...data.map(d => d.y)) - 2;
    const maxWeight = Math.max(...data.map(d => d.y)) + 2;
    const weightRange = maxWeight - minWeight || 1;
    
    const xScale = (width - padding - 20) / (data.length - 1);
    const yScale = (height - 2 * padding) / weightRange;
    
    return data.map((point, index) => {
      const x = padding + index * xScale;
      const y = height - padding - (point.y - minWeight) * yScale;
      return index === 0 ? `M ${x} ${y}` : `L ${x} ${y}`;
    }).join(' ');
  };

  if (weightHistory.length < 2) {
    return null;
  }

  return (
    <div className="glass-card-light border border-white/20 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-200">
          {showBMI ? 'BMI Progress' : 'Weight Progress'}
        </h3>
        {userHeight ? (
          <div className="flex bg-white/10 rounded-lg p-1 border border-white/20">
            <button
              onClick={() => onToggleBMI(false)}
              className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                !showBMI
                  ? "bg-gradient-to-r from-indigo-500/30 to-slate-500/30 text-indigo-200 shadow-lg"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              Weight
            </button>
            <button
              onClick={() => onToggleBMI(true)}
              className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                showBMI
                  ? "bg-gradient-to-r from-indigo-500/30 to-slate-500/30 text-indigo-200 shadow-lg"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              BMI
            </button>
          </div>
        ) : null}
      </div>
      
      <div className="flex justify-center">
        <div className="relative">
          <svg width="400" height="200" className="overflow-visible">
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
            
            {/* Y-axis grid lines and labels */}
            {(() => {
              const width = 400;
              const height = 200;
              const padding = 60; // Increased padding for y-axis labels
              const minWeight = Math.min(...chartData.map(d => d.y)) - 2;
              const maxWeight = Math.max(...chartData.map(d => d.y)) + 2;
              const weightRange = maxWeight - minWeight || 1;
              const yTicks = 3; // Only show 3 values: bottom, middle, top
              
              return Array.from({ length: yTicks }, (_, i) => {
                const weight = minWeight + (i * weightRange / (yTicks - 1));
                const y = height - padding - (i * (height - 2 * padding) / (yTicks - 1));
                
                return (
                  <g key={i}>
                    {/* Grid line */}
                    <line
                      x1={padding}
                      y1={y}
                      x2={width - 20}
                      y2={y}
                      stroke="rgba(255, 255, 255, 0.1)"
                      strokeWidth="1"
                      strokeDasharray="2,2"
                    />
                    {/* Y-axis label */}
                    <text
                      x={padding - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="text-xs fill-gray-400"
                      fontSize="12"
                    >
                      {showBMI ? weight.toFixed(1) : `${weight.toFixed(0)}kg`}
                    </text>
                  </g>
                );
              });
            })()}
            
            {/* Y-axis line */}
            <line
              x1={60}
              y1={40}
              x2={60}
              y2={160}
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="1"
            />
            
            {/* Area under curve */}
            <path
              d={`${createPath(chartData)} L 380 160 L 60 160 Z`}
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
            
            {/* Data points with hover detection */}
            {chartData.map((point, index) => {
              const width = 400;
              const height = 200;
              const padding = 60;
              const minWeight = Math.min(...chartData.map(d => d.y)) - 2;
              const maxWeight = Math.max(...chartData.map(d => d.y)) + 2;
              const weightRange = maxWeight - minWeight || 1;
              const xScale = (width - padding - 20) / (chartData.length - 1);
              const yScale = (height - 2 * padding) / weightRange;
              
              const x = padding + index * xScale;
              const y = height - padding - (point.y - minWeight) * yScale;
              
              return (
                <g key={point.id}>
                  {/* Invisible larger circle for easier hover detection */}
                  <circle
                    cx={x}
                    cy={y}
                    r="12"
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPoint({
                      x,
                      y,
                      weight: point.y,
                      date: new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                    })}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                  {/* Visible data point */}
                  <circle
                    cx={x}
                    cy={y}
                    r={hoveredPoint?.x === x && hoveredPoint?.y === y ? "6" : "4"}
                    fill="white"
                    stroke="url(#weightGradient)"
                    strokeWidth="2"
                    className="transition-all cursor-pointer pointer-events-none"
                  />
                </g>
              );
            })}
            
            {/* Floating tooltip */}
            {hoveredPoint && (
              <g>
                <rect
                  x={hoveredPoint.x - 35}
                  y={hoveredPoint.y - 45}
                  width="70"
                  height="30"
                  rx="6"
                  fill="rgba(0, 0, 0, 0.9)"
                  stroke="rgba(99, 102, 241, 0.6)"
                  strokeWidth="1"
                />
                <text
                  x={hoveredPoint.x}
                  y={hoveredPoint.y - 30}
                  textAnchor="middle"
                  className="fill-white font-semibold"
                  fontSize="12"
                >
                  {showBMI ? hoveredPoint.weight.toFixed(1) : `${hoveredPoint.weight}kg`}
                </text>
                <text
                  x={hoveredPoint.x}
                  y={hoveredPoint.y - 18}
                  textAnchor="middle"
                  className="fill-gray-300"
                  fontSize="10"
                >
                  {hoveredPoint.date}
                </text>
              </g>
            )}
          </svg>
          
          {/* Chart labels */}
          <div className="flex justify-between text-xs text-gray-500 mt-2 ml-12 mr-4">
            <span>{chartData.length > 0 ? new Date(chartData[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</span>
            <span>{chartData.length > 0 ? new Date(chartData[chartData.length - 1].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</span>
          </div>
        </div>
      </div>
    </div>
  );
}