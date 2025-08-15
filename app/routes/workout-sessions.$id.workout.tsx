import type { Route } from "./+types/workout-sessions.$id.workout";
import { sessionQueries, setQueries } from "~/db/queries";
import { redirect, useActionData, useNavigation } from "react-router";
import { useState, useEffect } from "react";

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
  
  if (request.method === "GET") {
    const url = new URL(request.url);
    const intent = url.searchParams.get("intent");
    
    if (intent === "complete_session") {
      try {
        sessionQueries.complete(sessionId);
        return redirect(`/workout-sessions/${sessionId}/workout?completed=true`);
      } catch (error) {
        return { error: "Failed to complete session" };
      }
    }
    
    return null;
  }
  
  const formData = await request.formData();
  const intent = formData.get("intent") as string;
  
  if (intent === "complete_session") {
    try {
      sessionQueries.complete(sessionId);
      return redirect(`/workout-sessions/${sessionId}/workout?completed=true`);
    } catch (error) {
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
      if (wasCompleted || session.completed_at) {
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
          const sessionForm = new FormData();
          sessionForm.append("intent", "complete_session");
          
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = window.location.pathname;
          form.appendChild(sessionForm);
          
          for (const [key, value] of sessionForm.entries()) {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = key;
            input.value = value as string;
            form.appendChild(input);
          }
          
          document.body.appendChild(form);
          form.submit();
        });
      } else {
        // Complete session using form submission to ensure proper redirect handling
        const sessionForm = new FormData();
        sessionForm.append("intent", "complete_session");
        
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = window.location.pathname;
        
        for (const [key, value] of sessionForm.entries()) {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value as string;
          form.appendChild(input);
        }
        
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

  const DancingCat = () => (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="text-8xl animate-bounce mb-6">
        🐱
      </div>
      <div className="text-6xl mb-4">🎉</div>
      <h2 className="text-3xl font-bold text-green-600 mb-2">Workout Complete!</h2>
      <p className="text-lg text-gray-600 mb-6">Great job finishing your session!</p>
      <div className="flex gap-4">
        <a
          href="/calendar"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          Back to Calendar
        </a>
        <a
          href="/workout-sessions"
          className="bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
        >
          All Sessions
        </a>
      </div>
    </div>
  );

  if (showCompletion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <DancingCat />
      </div>
    );
  }

  if (!currentExercise) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No exercises found</h2>
          <p className="text-gray-600 mb-6">This session doesn't have any exercises yet.</p>
          <a
            href={`/workout-sessions/${params.id}/edit`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Add Exercises
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header with Progress */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <a 
                href="/calendar" 
                className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Back to calendar"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </a>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{session.name}</h1>
                <p className="text-sm text-gray-600">{session.workout_name}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">
                {completedExercises + 1} / {totalExercises}
              </div>
              <div className="text-xs text-gray-500">Exercises</div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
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
              <div className="bg-white rounded-2xl p-8 text-center shadow-2xl max-w-sm mx-4">
                <div className="text-6xl mb-4">😴</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Rest Time</h3>
                <div className="text-6xl font-bold text-orange-600 mb-4">
                  {formatTime(restTimeLeft)}
                </div>
                <p className="text-gray-600 mb-6">Take a break before the next exercise</p>
                <button
                  onClick={() => {
                    setIsResting(false);
                    setRestTimeLeft(0);
                    // Advance to next exercise immediately
                    setCurrentExerciseIndex(prev => prev + 1);
                    setActualReps("");
                    setActualDuration("");
                  }}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Skip Rest
                </button>
              </div>
            </div>
          )}
          {/* Current Exercise Card */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
            <div className="text-center mb-8">
              <div className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium mb-4">
                Exercise {currentExerciseIndex + 1}
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{currentExercise.exercise_name}</h2>
              <div className="text-lg text-gray-600 mb-6">
                {currentExercise.category && (
                  <span className="inline-block bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm mr-2">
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
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-600">{currentExercise.target_reps}</div>
                    <div className="text-sm text-green-700">Target Reps</div>
                  </div>
                )}
                {currentExercise.target_duration_seconds && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="text-2xl font-bold text-blue-600">{currentExercise.target_duration_seconds}s</div>
                    <div className="text-sm text-blue-700">Duration</div>
                  </div>
                )}
              </div>

              {/* Instructions */}
              {currentExercise.instructions && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Instructions:</h3>
                  <p className="text-gray-700">{currentExercise.instructions}</p>
                </div>
              )}

              {/* Form Tips */}
              {currentExercise.form_tips && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">💡 Form Tips:</h3>
                  <p className="text-gray-700">{currentExercise.form_tips}</p>
                </div>
              )}

              {/* Actual Performance Inputs */}
              {exerciseStarted && (
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Record Your Performance:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentExercise.target_reps && (
                      <div>
                        <label htmlFor="actual_reps" className="block text-sm font-medium text-gray-700 mb-2">
                          Actual Reps
                        </label>
                        <input
                          type="number"
                          id="actual_reps"
                          value={actualReps}
                          onChange={(e) => setActualReps(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder={currentExercise.target_reps?.toString()}
                        />
                      </div>
                    )}
                    {currentExercise.target_duration_seconds && (
                      <div>
                        <label htmlFor="actual_duration" className="block text-sm font-medium text-gray-700 mb-2">
                          Actual Duration (seconds)
                        </label>
                        <input
                          type="number"
                          id="actual_duration"
                          value={actualDuration}
                          onChange={(e) => setActualDuration(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
                <div className="text-5xl font-bold text-blue-600 mb-2">
                  {formatTime(exerciseTimeLeft)}
                </div>
                <div className="text-sm text-blue-700 mb-4">Time Remaining</div>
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
                  className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium text-sm hover:bg-gray-700 transition-colors"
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
                className="bg-blue-600 text-white px-12 py-4 rounded-2xl font-bold text-xl hover:bg-blue-700 focus:ring-4 focus:ring-blue-500 focus:ring-offset-2 transition-all transform hover:scale-105"
              >
                🚀 Start Exercise
              </button>
            ) : !isDuringExercise ? (
              <button
                onClick={handleDone}
                disabled={navigation.state === "submitting"}
                className="bg-green-600 text-white px-12 py-4 rounded-2xl font-bold text-xl hover:bg-green-700 focus:ring-4 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
              >
                {navigation.state === "submitting" ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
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
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800 text-center">{actionData.error}</p>
            </div>
          )}
        </div>
        
        {/* Add bottom padding on mobile to prevent content being hidden behind fixed button */}
        <div className="h-24 md:hidden"></div>
      </main>

      {/* Fixed Mobile Action Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 md:hidden">
        {!exerciseStarted ? (
          <button
            onClick={handleStart}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-xl hover:bg-blue-700 focus:ring-4 focus:ring-blue-500 focus:ring-offset-2 transition-all"
          >
            🚀 Start Exercise
          </button>
        ) : !isDuringExercise ? (
          <button
            onClick={handleDone}
            disabled={navigation.state === "submitting"}
            className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-xl hover:bg-green-700 focus:ring-4 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {navigation.state === "submitting" ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7938l3-2.647z"></path>
                </svg>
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
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-2">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {formatTime(exerciseTimeLeft)}
              </div>
              <div className="text-xs text-blue-700 mb-3">Time Remaining</div>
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
                className="bg-gray-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-gray-700 transition-colors"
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