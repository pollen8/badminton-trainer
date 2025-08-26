import type { Route } from "./+types/sessions.$id.workout";
import { sessionQueries, setQueries, userPlanQueries } from "~/db/queries";
import { userPlanSessionQueries } from "~/db/queries/userPlanSessionQueries-tauri";
import { redirect, useActionData, useNavigation } from "react-router";
import { useState, useEffect } from "react";
import { LuChevronLeft, LuLoaderCircle } from "react-icons/lu";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Workout Session - Exercise Tracker` },
    { name: "description", content: "Complete your workout session" },
  ];
}

export function loader({ params }: Route.LoaderArgs) {
  const sessionId = parseInt(params.id);
  const session = sessionQueries.getById(sessionId);
  const exerciseSets = setQueries.getBySessionId(sessionId);
  
  if (!session) {
    throw new Response("Session not found", { status: 404 });
  }
  
  return { session, exerciseSets };
}

export async function action({ request, params }: Route.ActionArgs) {
  const sessionId = parseInt(params.id);
  
  const formData = await request.formData();
  const intent = formData.get("intent") as string;
  
  if (intent === "complete_session") {
    try {
      const { getAuth } = await import("@clerk/react-router/ssr.server");
      const auth = await getAuth({ request });
      
      if (!auth?.userId) {
        return { error: "User not authenticated" };
      }

      // Step 1: Mark the user_plan_session as completed
      const userPlanSessions = await userPlanSessionQueries.getByUserId(auth.userId);
      const relevantUserPlanSession = userPlanSessions.find(ups => 
        ups.session_id === sessionId && !ups.completed
      );
      
      if (relevantUserPlanSession) {
        await userPlanSessionQueries.markCompleted(relevantUserPlanSession.id);
        
        // Step 2: Check if all sessions in the plan are now completed
        const completionStats = await userPlanSessionQueries.checkPlanCompletion(auth.userId, relevantUserPlanSession.user_plan_id);
        
        if (completionStats && completionStats.total_sessions === completionStats.completed_sessions) {
          // Step 3: All sessions complete - mark the user_plan as completed
          userPlanQueries.complete(relevantUserPlanSession.user_plan_id);
          // Step 4: Redirect to plan completion congratulations
          return redirect(`/congratulations?userPlanId=${relevantUserPlanSession.user_plan_id}`);
        } else {
          // Step 3: Only session complete - show session completion message
          return redirect(`/sessions/${sessionId}/workout?sessionCompleted=true`);
        }
      }
      
      // Fallback - no user_plan_session found, just show session completion
      return redirect(`/sessions/${sessionId}/workout?sessionCompleted=true`);
    } catch (error) {
      console.error("Error completing session:", error);
      return { error: "Failed to complete session" };
    }
  }
  
  if (intent === "complete_exercise") {
    const setId = parseInt(formData.get("set_id") as string);
    const actualReps = formData.get("actual_reps") as string;
    const actualDuration = formData.get("actual_duration") as string;
    
    try {
      setQueries.complete(
        setId, 
        actualReps ? parseInt(actualReps) : undefined,
        actualDuration ? parseInt(actualDuration) : undefined
      );
      return { success: true };
    } catch (error) {
      return { error: "Failed to complete exercise" };
    }
  }
  
  return { error: "Invalid action" };
}

export default function SessionWorkout({ loaderData, params }: Route.ComponentProps) {
  const { session, exerciseSets } = loaderData;
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [actualReps, setActualReps] = useState("");
  const [actualDuration, setActualDuration] = useState("");
  const [showCompletion, setShowCompletion] = useState(false);
  const [isResting, setIsResting] = useState(false);
  const [restTimeLeft, setRestTimeLeft] = useState(0);
  const [exerciseStarted, setExerciseStarted] = useState(false);
  const [isDuringExercise, setIsDuringExercise] = useState(false);
  const [exerciseTimeLeft, setExerciseTimeLeft] = useState(0);

  useEffect(() => {
    // Check if session was just completed (client-side only)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      const wasCompleted = url.searchParams.get('completed') === 'true';
      const sessionCompleted = url.searchParams.get('sessionCompleted') === 'true';
      if (wasCompleted || sessionCompleted || session.completed_at) {
        setShowCompletion(true);
      }
    } else if (session.completed_at) {
      setShowCompletion(true);
    }
  }, [session.completed_at]);

  // Rest timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isResting && restTimeLeft > 0) {
      interval = setInterval(() => {
        setRestTimeLeft(prev => {
          if (prev <= 1) {
            setIsResting(false);
            setExerciseStarted(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isResting, restTimeLeft]);

  // Exercise duration timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isDuringExercise && exerciseTimeLeft > 0) {
      interval = setInterval(() => {
        setExerciseTimeLeft(prev => {
          if (prev <= 1) {
            setIsDuringExercise(false);
            // Auto-fill the actual duration when timer completes
            if (currentExercise?.target_duration_seconds) {
              setActualDuration(currentExercise.target_duration_seconds.toString());
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isDuringExercise, exerciseTimeLeft]);

  // Reset exercise started state when changing exercises
  useEffect(() => {
    setExerciseStarted(false);
    setIsResting(false);
    setRestTimeLeft(0);
    setIsDuringExercise(false);
    setExerciseTimeLeft(0);
  }, [currentExerciseIndex]);

  // Get current exercise
  const currentExercise = exerciseSets[currentExerciseIndex];
  const isLastExercise = currentExerciseIndex === exerciseSets.length - 1;
  const completedExercises = currentExerciseIndex;
  const totalExercises = exerciseSets.length;

  const handleStart = () => {
    setExerciseStarted(true);
    
    // If exercise has a target duration, start the timer
    if (currentExercise?.target_duration_seconds) {
      setIsDuringExercise(true);
      setExerciseTimeLeft(currentExercise.target_duration_seconds);
    }
  };

  const handleDone = () => {
    if (isLastExercise) {
      // Mark current exercise as complete and finish session
      if (currentExercise && !currentExercise.completed) {
        const exerciseForm = new FormData();
        exerciseForm.append("intent", "complete_exercise");
        exerciseForm.append("set_id", currentExercise.id.toString());
        exerciseForm.append("actual_reps", actualReps);
        exerciseForm.append("actual_duration", actualDuration);
        
        fetch(window.location.pathname, {
          method: "POST",
          body: exerciseForm,
        }).then(() => {
          // Then complete session using form submission to ensure proper redirect handling
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = window.location.pathname;
          
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = 'intent';
          input.value = 'complete_session';
          form.appendChild(input);
          
          document.body.appendChild(form);
          form.submit();
        });
      } else {
        // Complete session using form submission to ensure proper redirect handling
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = window.location.pathname;
        
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = 'intent';
        input.value = 'complete_session';
        form.appendChild(input);
        
        document.body.appendChild(form);
        form.submit();
      }
    } else {
      // Mark current exercise as complete and start rest timer
      if (currentExercise && !currentExercise.completed) {
        const form = new FormData();
        form.append("intent", "complete_exercise");
        form.append("set_id", currentExercise.id.toString());
        form.append("actual_reps", actualReps);
        form.append("actual_duration", actualDuration);
        
        fetch(window.location.pathname, {
          method: "POST",
          body: form,
        }).then(() => {
          // Start rest timer if there's rest time
          const restTime = currentExercise.target_rest_seconds || 0;
          if (restTime > 0) {
            setIsResting(true);
            setRestTimeLeft(restTime);
          }
          
          // Move to next exercise after a short delay (or immediately if no rest)
          setTimeout(() => {
            setCurrentExerciseIndex(prev => prev + 1);
            setActualReps("");
            setActualDuration("");
          }, restTime > 0 ? restTime * 1000 : 500);
        });
      } else {
        // Start rest timer if there's rest time
        const restTime = currentExercise?.target_rest_seconds || 0;
        if (restTime > 0) {
          setIsResting(true);
          setRestTimeLeft(restTime);
        }
        
        setTimeout(() => {
          setCurrentExerciseIndex(prev => prev + 1);
          setActualReps("");
          setActualDuration("");
        }, restTime > 0 ? restTime * 1000 : 500);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const SessionComplete = () => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mb-6 animate-bounce shadow-lg">
        <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      </div>
      <h2 className="text-3xl font-bold text-green-300 mb-2">Session Complete!</h2>
      <p className="text-lg text-gray-300 mb-2">Great work finishing this workout!</p>
      <p className="text-sm text-gray-400 mb-6">{session.name}</p>
      <div className="flex flex-col sm:flex-row gap-4">
        <a
          href="/"
          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105"
        >
          Back to Home
        </a>
        <a
          href="/calendar"
          className="bg-gray-700/50 hover:bg-gray-600/50 text-gray-200 px-6 py-3 rounded-xl font-medium transition-colors"
        >
          View Calendar
        </a>
      </div>
    </div>
  );

  if (showCompletion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center">
        <SessionComplete />
      </div>
    );
  }

  if (!currentExercise) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center">
        <div className="text-center glass-card p-8">
          <h2 className="text-2xl font-bold text-gray-200 mb-4">No exercises found</h2>
          <p className="text-gray-400 mb-6">This session doesn't have any exercises yet.</p>
          <a
            href={`/sessions/${params.id}/edit`}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105"
          >
            Add Exercises
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">
      {/* Header with Progress */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <a 
                href="/calendar" 
                className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
                aria-label="Back to calendar"
              >
                <LuChevronLeft className="w-5 h-5" />
              </a>
              <div>
                <h1 className="text-xl font-bold text-gray-200">{session.name}</h1>
                <p className="text-sm text-gray-400">{session.plan_name}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-indigo-300">
                {completedExercises + 1} / {totalExercises}
              </div>
              <div className="text-xs text-gray-400">Exercises</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-700/30 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((completedExercises) / totalExercises) * 100}%` }}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-8">
        <div className="max-w-2xl mx-auto">
          
          {/* Rest Timer Overlay */}
          {isResting && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
              <div className="glass-card p-8 text-center shadow-2xl max-w-sm mx-4">
                <div className="text-6xl mb-4">😴</div>
                <h3 className="text-2xl font-bold text-gray-200 mb-2">Rest Time</h3>
                <div className="text-6xl font-bold text-orange-300 mb-4">
                  {formatTime(restTimeLeft)}
                </div>
                <p className="text-gray-300 mb-6">Take a break before the next exercise</p>
                <button
                  onClick={() => {
                    setIsResting(false);
                    setRestTimeLeft(0);
                    // Advance to next exercise immediately
                    setCurrentExerciseIndex(prev => prev + 1);
                    setActualReps("");
                    setActualDuration("");
                  }}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                >
                  Skip Rest
                </button>
              </div>
            </div>
          )}
          {/* Current Exercise Card */}
          <div className="glass-card p-8 mb-6">
            <div className="text-center mb-8">
              <div className="inline-block bg-indigo-500/20 text-indigo-300 px-3 py-1 rounded-full text-sm font-medium mb-4">
                Exercise {currentExerciseIndex + 1}
              </div>
              <h2 className="text-3xl font-bold text-gray-200 mb-2">{currentExercise.exercise_name}</h2>
              <div className="text-lg text-gray-600 mb-6">
                {currentExercise.category && (
                  <span className="inline-block bg-gray-700/30 text-gray-300 px-3 py-1 rounded-full text-sm mr-2">
                    {currentExercise.category}
                  </span>
                )}
              </div>
            </div>

            {/* Exercise Details */}
            <div className="space-y-6">
              {/* Target Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
                {currentExercise.target_reps && (
                  <div className="bg-green-500/10 border border-green-400/30 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-300">{currentExercise.target_reps}</div>
                    <div className="text-sm text-green-400">Target Reps</div>
                  </div>
                )}
                {currentExercise.target_duration_seconds && (
                  <div className="bg-blue-500/10 border border-blue-400/30 rounded-lg p-4">
                    <div className="text-2xl font-bold text-blue-300">{currentExercise.target_duration_seconds}s</div>
                    <div className="text-sm text-blue-400">Duration</div>
                  </div>
                )}
              </div>

              {/* Instructions */}
              {currentExercise.instructions && (
                <div className="bg-gray-800/30 border border-gray-600/30 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-200 mb-2">Instructions:</h3>
                  <p className="text-gray-300">{currentExercise.instructions}</p>
                </div>
              )}

              {/* Form Tips */}
              {currentExercise.form_tips && (
                <div className="bg-yellow-500/10 border border-yellow-400/30 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-200 mb-2">💡 Form Tips:</h3>
                  <p className="text-gray-300">{currentExercise.form_tips}</p>
                </div>
              )}

              {/* Actual Performance Inputs */}
              {exerciseStarted && (
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-200 mb-4">Record Your Performance:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentExercise.target_reps && (
                      <div>
                        <label htmlFor="actual_reps" className="block text-sm font-medium text-gray-300 mb-2">
                          Actual Reps
                        </label>
                        <input
                          type="number"
                          id="actual_reps"
                          value={actualReps}
                          onChange={(e) => setActualReps(e.target.value)}
                          className="w-full px-4 py-3 bg-gray-800/30 border border-gray-600/30 rounded-lg text-base text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder={currentExercise.target_reps?.toString()}
                        />
                      </div>
                    )}
                    {currentExercise.target_duration_seconds && (
                      <div>
                        <label htmlFor="actual_duration" className="block text-sm font-medium text-gray-300 mb-2">
                          Actual Duration (seconds)
                        </label>
                        <input
                          type="number"
                          id="actual_duration"
                          value={actualDuration}
                          onChange={(e) => setActualDuration(e.target.value)}
                          className="w-full px-4 py-3 bg-gray-800/30 border border-gray-600/30 rounded-lg text-base text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder={currentExercise.target_duration_seconds?.toString()}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Exercise Duration Timer Display */}
          {isDuringExercise && (
            <div className="text-center mb-6">
              <div className="bg-blue-500/10 border border-blue-400/30 rounded-2xl p-6">
                <div className="text-5xl font-bold text-blue-300 mb-2">
                  {formatTime(exerciseTimeLeft)}
                </div>
                <div className="text-sm text-blue-400 mb-4">Time Remaining</div>
                <button
                  onClick={() => {
                    setExerciseTimeLeft(0);
                    setIsDuringExercise(false);
                    // Auto-fill the actual duration with time completed
                    if (currentExercise?.target_duration_seconds) {
                      const timeCompleted = currentExercise.target_duration_seconds - exerciseTimeLeft;
                      setActualDuration(timeCompleted.toString());
                    }
                  }}
                  className="bg-gray-700/50 hover:bg-gray-600/50 text-gray-200 px-6 py-2 rounded-xl font-medium text-sm transition-colors"
                >
                  Skip Timer
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons - Desktop */}
          <div className="hidden md:block text-center space-y-4">
            {!exerciseStarted ? (
              <button
                onClick={handleStart}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-12 py-4 rounded-2xl font-bold text-xl focus:ring-4 focus:ring-indigo-500 focus:ring-offset-2 transition-all transform hover:scale-105"
              >
                🚀 Start Exercise
              </button>
            ) : !isDuringExercise ? (
              <button
                onClick={handleDone}
                disabled={navigation.state === "submitting"}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white px-12 py-4 rounded-2xl font-bold text-xl focus:ring-4 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
              >
                {navigation.state === "submitting" ? (
                  <span className="flex items-center justify-center">
                    <LuLoaderCircle className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                    {isLastExercise ? "Finishing..." : "Recording..."}
                  </span>
                ) : (
                  <>
                    {isLastExercise ? "🎉 Finish Workout!" : "✅ Done - Next Exercise"}
                  </>
                )}
              </button>
            ) : null}
          </div>


          {actionData?.error && (
            <div className="mt-4 bg-red-500/10 border border-red-400/30 rounded-lg p-4">
              <p className="text-red-300 text-center">{actionData.error}</p>
            </div>
          )}
        </div>
        
        {/* Add bottom padding on mobile to prevent content being hidden behind fixed button */}
        <div className="h-24 md:hidden"></div>
      </main>

      {/* Fixed Mobile Action Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 glass-card-light border-t border-white/20 md:hidden">
        {!exerciseStarted ? (
          <button
            onClick={handleStart}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white py-4 rounded-2xl font-bold text-xl focus:ring-4 focus:ring-indigo-500 focus:ring-offset-2 transition-all"
          >
            🚀 Start Exercise
          </button>
        ) : !isDuringExercise ? (
          <button
            onClick={handleDone}
            disabled={navigation.state === "submitting"}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white py-4 rounded-2xl font-bold text-xl focus:ring-4 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {navigation.state === "submitting" ? (
              <span className="flex items-center justify-center">
                <LuLoaderCircle className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                {isLastExercise ? "Finishing..." : "Recording..."}
              </span>
            ) : (
              <>
                {isLastExercise ? "🎉 Finish Workout!" : "✅ Done - Next Exercise"}
              </>
            )}
          </button>
        ) : (
          /* Timer display on mobile */
          <div className="text-center">
            <div className="bg-blue-500/10 border border-blue-400/30 rounded-2xl p-4 mb-2">
              <div className="text-4xl font-bold text-blue-300 mb-2">
                {formatTime(exerciseTimeLeft)}
              </div>
              <div className="text-xs text-blue-400 mb-3">Time Remaining</div>
              <button
                onClick={() => {
                  setExerciseTimeLeft(0);
                  setIsDuringExercise(false);
                  // Auto-fill the actual duration with time completed
                  if (currentExercise?.target_duration_seconds) {
                    const timeCompleted = currentExercise.target_duration_seconds - exerciseTimeLeft;
                    setActualDuration(timeCompleted.toString());
                  }
                }}
                className="bg-gray-700/50 hover:bg-gray-600/50 text-gray-200 px-4 py-2 rounded-xl font-medium text-sm transition-colors"
              >
                Skip Timer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}