import { useState } from "react";

interface MeasurementSliderProps {
  value: number;
  onChange: (value: number) => void;
  type: "weight" | "height";
  className?: string;
}

export function MeasurementSlider({ value, onChange, type, className = "" }: MeasurementSliderProps) {
  const [useMetric, setUseMetric] = useState(true);

  // Weight conversions (kg/lbs)
  const kgToLbs = (kg: number) => kg * 2.20462;
  const lbsToKg = (lbs: number) => lbs / 2.20462;

  // Height conversions (cm/inches)
  const cmToInches = (cm: number) => cm / 2.54;
  const inchesToCm = (inches: number) => inches * 2.54;

  const getDisplayConfig = () => {
    if (type === "weight") {
      return {
        displayValue: useMetric ? value : kgToLbs(value),
        minValue: useMetric ? 30 : kgToLbs(30),
        maxValue: useMetric ? 150 : kgToLbs(150),
        stepSize: useMetric ? 0.5 : 1,
        unit: useMetric ? "kg" : "lbs",
        altUnit: useMetric ? "lbs" : "kg",
        markers: useMetric 
          ? ["30kg", "90kg", "150kg"]
          : ["66lbs", "198lbs", "330lbs"],
        convertToStored: (displayVal: number) => useMetric ? displayVal : lbsToKg(displayVal)
      };
    } else {
      return {
        displayValue: useMetric ? value : cmToInches(value),
        minValue: useMetric ? 120 : cmToInches(120),
        maxValue: useMetric ? 220 : cmToInches(220),
        stepSize: useMetric ? 1 : 0.5,
        unit: useMetric ? "cm" : "in",
        altUnit: useMetric ? "in" : "cm",
        markers: useMetric 
          ? ["120cm", "170cm", "220cm"]
          : ["4'0\"", "5'7\"", "7'3\""],
        convertToStored: (displayVal: number) => useMetric ? displayVal : inchesToCm(displayVal)
      };
    }
  };

  const config = getDisplayConfig();

  return (
    <div className={`space-y-8 ${className}`}>
      {/* Unit Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex items-center bg-gray-800/50 rounded-xl p-1 border border-gray-600/30">
          <button
            type="button"
            onClick={() => setUseMetric(true)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              useMetric 
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {type === "weight" ? "KG" : "CM"}
          </button>
          <button
            type="button"
            onClick={() => setUseMetric(false)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              !useMetric 
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {type === "weight" ? "LBS" : "IN"}
          </button>
        </div>
      </div>

      {/* Value Display */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-2 border-indigo-400/30 mb-4">
          <div className="text-center">
            <div className="text-3xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
              {type === "height" && !useMetric 
                ? `${Math.floor(config.displayValue / 12)}'${Math.round(config.displayValue % 12)}"` 
                : Math.round(config.displayValue * 10) / 10
              }
            </div>
            <div className="text-sm text-gray-400 mt-1">
              {type === "height" && !useMetric ? "" : config.unit}
            </div>
          </div>
        </div>
      </div>

      {/* Custom Slider */}
      <div className="relative px-4">
        <input
          type="range"
          min={config.minValue}
          max={config.maxValue}
          step={config.stepSize}
          value={config.displayValue}
          onChange={(e) => {
            const newDisplayValue = parseFloat(e.target.value);
            onChange(config.convertToStored(newDisplayValue));
          }}
          className="measurement-slider w-full h-3 bg-gradient-to-r from-gray-700 to-gray-600 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, 
              rgb(99 102 241) 0%, 
              rgb(139 92 246) ${((config.displayValue - config.minValue) / (config.maxValue - config.minValue)) * 100}%, 
              rgb(55 65 81) ${((config.displayValue - config.minValue) / (config.maxValue - config.minValue)) * 100}%, 
              rgb(55 65 81) 100%)`
          }}
        />
        
        {/* Markers */}
        <div className="flex justify-between text-xs text-gray-500 mt-2 px-1">
          <span>{config.markers[0]}</span>
          <span className="text-gray-400">{config.markers[1]}</span>
          <span>{config.markers[2]}</span>
        </div>
      </div>

      {/* Fine tune buttons */}
      <div className="flex items-center justify-center space-x-6">
        <button
          type="button"
          onClick={() => onChange(Math.max(type === "weight" ? 30 : 120, value - config.stepSize))}
          className="group relative w-14 h-14 rounded-xl bg-gradient-to-br from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 border border-gray-500/30"
        >
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/10 to-transparent opacity-50"></div>
          <span className="relative text-2xl font-bold leading-none">−</span>
        </button>
        <button
          type="button"
          onClick={() => onChange(Math.min(type === "weight" ? 150 : 220, value + config.stepSize))}
          className="group relative w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 border border-indigo-400/30"
        >
          <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent opacity-60"></div>
          <span className="relative text-2xl font-bold leading-none">+</span>
        </button>
      </div>
    </div>
  );
}