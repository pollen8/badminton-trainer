import { useState, useEffect } from "react";
import { LuScale, LuPlus } from "react-icons/lu";
import { userQueries, userWeightQueries } from "~/db/queries";
import { WeightChart } from "~/components/weight/WeightChart";
import { BMIUnavailableMessage } from "~/components/weight/BMIUnavailableMessage";
import { AddWeightModal } from "~/components/weight/AddWeightModal";
import { WeightEmptyState } from "~/components/weight/WeightEmptyState";
import { CurrentWeightCard } from "~/components/weight/CurrentWeightCard";
import { WeightChangeCard } from "~/components/weight/WeightChangeCard";
import { MeasurementsCountCard } from "~/components/weight/MeasurementsCountCard";
import { type User, type UserWeight } from "~/db/types";

export function meta() {
  return [
    { title: "Weight Tracking - Exercise Tracker" },
    { name: "description", content: "Track your weight progress over time" },
  ];
}

// BMI calculation helper
const calculateBMI = (weightKg: number, heightCm: number): number => {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
};

// BMI category helper
const getBMICategory = (bmi: number): { label: string; color: string } => {
  if (bmi < 18.5) return { label: "Underweight", color: "text-blue-400" };
  if (bmi < 25) return { label: "Normal", color: "text-green-400" };
  if (bmi < 30) return { label: "Overweight", color: "text-yellow-400" };
  return { label: "Obese", color: "text-red-400" };
};

export default function Weight() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showBMI, setShowBMI] = useState(false);
  const [userHeight, setUserHeight] = useState<number | null>(null);
  const [weightHistory, setWeightHistory] = useState<UserWeight[]>([]);
  const [user, setUserData] = useState<User | null>(null);

  // Load user data and weight history
  useEffect(() => {
    const loadData = async () => {
      // For now, we'll use a hardcoded user ID since we removed authentication
      const userId = 1;

      try {
        const userDataResult = await userQueries.getById(userId);
        const weightHistoryResult = userDataResult
          ? await userWeightQueries.getByUserId(userId.toString())
          : [];

        setUserData(userDataResult);
        setUserHeight(userDataResult?.height_cm || null);
        setWeightHistory(weightHistoryResult || []);
        console.log("weight history", weightHistoryResult);
      } catch (error) {
        console.error("Error loading user data:", error);
        setUserHeight(null);
        setWeightHistory([]);
        setUserData(null);
      }
    };

    loadData();
  }, []);

  const saveWeightEntry = async (weightValue: number) => {
    const userId = 1; // Use the same hardcoded user ID

    setIsLoading(true);

    try {
      // Add weight entry directly to database
      await userWeightQueries.create({
        user_id: userId,
        weight_kg: weightValue,
        recorded_at: new Date().toISOString(),
      });

      // Reload weight history
      const updatedWeightHistory = await userWeightQueries.getByUserId(userId.toString());
      setWeightHistory(updatedWeightHistory || []);

      setShowAddForm(false);
    } catch (error) {
      console.error("Error saving weight:", error);
      // You could add error state handling here if needed
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate stats
  const latestWeight = weightHistory[0];
  const previousWeight = weightHistory[1];
  const weightChange =
    latestWeight && previousWeight
      ? latestWeight.weight_kg - previousWeight.weight_kg
      : 0;

  // Calculate BMI stats
  const latestBMI =
    latestWeight && userHeight
      ? calculateBMI(latestWeight.weight_kg, userHeight)
      : null;
  const previousBMI =
    previousWeight && userHeight
      ? calculateBMI(previousWeight.weight_kg, userHeight)
      : null;
  const bmiChange = latestBMI && previousBMI ? latestBMI - previousBMI : 0;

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
                <p className="text-gray-400">
                  Monitor your weight progress over time
                </p>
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
            <CurrentWeightCard
              latestWeight={latestWeight}
              latestBMI={latestBMI}
              showBMI={showBMI}
              getBMICategory={getBMICategory}
            />
            <WeightChangeCard
              previousWeight={previousWeight}
              previousBMI={previousBMI}
              weightChange={weightChange}
              bmiChange={bmiChange}
              showBMI={showBMI}
            />
            <MeasurementsCountCard count={weightHistory.length} />
          </div>

          {/* BMI unavailable message */}
          {!userHeight && weightHistory.length >= 2 && (
            <BMIUnavailableMessage />
          )}

          {/* Weight/BMI Chart */}
          {weightHistory.length >= 2 && (
            <WeightChart
              key={weightHistory.length}
              weightHistory={weightHistory}
              userHeight={userHeight}
              showBMI={showBMI}
              onToggleBMI={setShowBMI}
            />
          )}

          {/* Add Weight Modal */}
          <AddWeightModal
            isOpen={showAddForm}
            onClose={() => setShowAddForm(false)}
            onSave={(weight) => {
              saveWeightEntry(weight);
              setShowAddForm(false);
            }}
            isLoading={isLoading}
          />

          {/* Empty State */}
          {weightHistory.length < 2 && (
            <WeightEmptyState
              weightCount={weightHistory.length}
              onAddWeight={() => setShowAddForm(true)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
