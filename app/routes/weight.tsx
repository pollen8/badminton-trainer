import type { Route } from "./+types/weight";
import { useUser } from "@clerk/react-router";
import { useState } from "react";
import { useRevalidator } from "react-router";
import { LuScale, LuTrendingUp, LuPlus, LuActivity } from "react-icons/lu";
import { userQueries, userWeightQueries } from "~/db/queries";
import { WeightChart } from "~/components/weight/WeightChart";
import { BMIUnavailableMessage } from "~/components/weight/BMIUnavailableMessage";
import { AddWeightModal } from "~/components/weight/AddWeightModal";
import { WeightEmptyState } from "~/components/weight/WeightEmptyState";
import { CurrentWeightCard } from "~/components/weight/CurrentWeightCard";
import { WeightChangeCard } from "~/components/weight/WeightChangeCard";
import { MeasurementsCountCard } from "~/components/weight/MeasurementsCountCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Weight Tracking - Exercise Tracker" },
    { name: "description", content: "Track your weight progress over time" },
  ];
}

export async function loader(args: Route.LoaderArgs) {
  const { getAuth } = await import("@clerk/react-router/ssr.server");
  const auth = await getAuth(args);

  if (!auth?.userId) {
    return {
      userHeight: null,
      weightHistory: [],
      user: null,
    };
  }

  try {
    const userData = userQueries.getByClerkId(auth.userId);
    const weightHistory = userData
      ? userWeightQueries.getByUserId(userData.id)
      : [];

    return {
      userHeight: userData?.height_cm || null,
      weightHistory: weightHistory || [],
      user: userData,
    };
  } catch (error) {
    console.error("Error loading user data:", error);
    return {
      userHeight: null,
      weightHistory: [],
      user: null,
    };
  }
}

export async function action(args: Route.ActionArgs) {
  const { getAuth } = await import("@clerk/react-router/ssr.server");
  const auth = await getAuth(args);
  const { request } = args;

  if (!auth?.userId) {
    throw new Error("User not authenticated");
  }

  const formData = await request.formData();
  const intent = formData.get("intent") as string;
  const weight = formData.get("weight") as string;

  if (intent === "add_weight" && weight) {
    try {
      // Get or create user
      let userData = userQueries.getByClerkId(auth.userId);
      if (!userData) {
        const userResult = userQueries.create({
          clerk_id: auth.userId,
          name: auth.sessionClaims?.name || "User",
          email: auth.sessionClaims?.email || "user@example.com",
        });
        userData = userQueries.getByClerkId(auth.userId);
        if (!userData) throw new Error("Failed to create user");
      }

      // Add weight entry
      userWeightQueries.create({
        user_id: userData.id,
        weight_kg: parseFloat(weight),
        recorded_at: new Date().toISOString(),
      });

      return { success: true };
    } catch (error) {
      console.error("Error adding weight:", error);
      return { error: "Failed to add weight. Please try again." };
    }
  }

  return { error: "Invalid action" };
}

export default function Weight({ loaderData }: Route.ComponentProps) {
  const { user } = useUser();
  const revalidator = useRevalidator();
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showBMI, setShowBMI] = useState(false);

  const { userHeight, weightHistory } = loaderData;

  const saveWeightEntry = async (weightValue: number) => {
    if (!user?.id) return;

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("intent", "add_weight");
      formData.append("weight", weightValue.toString());

      const response = await fetch("/weight", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (result.error) {
        console.error("Error saving weight:", result.error);
      } else {
        setShowAddForm(false);
        // Revalidate loader data to get updated weight history
        revalidator.revalidate();
      }
    } catch (error) {
      console.error("Error saving weight:", error);
    } finally {
      setIsLoading(false);
    }
  };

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
