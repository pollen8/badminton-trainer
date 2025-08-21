import { useState } from "react";
import { LuScale } from "react-icons/lu";
import { MeasurementSlider } from "~/components/MeasurementSlider";
import { Form } from "react-router";

interface AddWeightModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  onSave: (weightValue: number) => void;
}

export function AddWeightModal({
  isOpen,
  onClose,
  isLoading,
  onSave,
}: AddWeightModalProps) {
  const [weight, setWeight] = useState(70);

  if (!isOpen) return null;

  return (
    <>
      {/* Modal Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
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
              <h3 className="text-xl font-semibold text-gray-100">
                Add Weight
              </h3>
            </div>
            <button
              onClick={onClose}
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
              onClick={onClose}
              className="px-6 py-3 text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(weight)}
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
  );
}
