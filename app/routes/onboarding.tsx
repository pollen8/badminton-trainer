import type { Route } from "./+types/onboarding";
import { userQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import React, { useState, useRef, useCallback, useEffect } from "react";
import { useUser } from "@clerk/react-router";
import { FormContainer, InputGroup, Input, Select, Option, FormError, SubmitButton } from "~/components/form";
import { LuUser, LuActivity, LuTrendingUp, LuUsers, LuUserCheck } from "react-icons/lu";
import { MeasurementSlider } from "~/components/MeasurementSlider";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Complete Your Profile - Exercise Tracker" },
    { name: "description", content: "Complete your profile to get started" },
  ];
}

export function loader({ request }: Route.LoaderArgs) {
  // Check if user is already onboarded by checking if they have complete profile data
  // This will be handled by the sync component redirecting them here if needed
  return {};
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const clerkId = formData.get("clerk_id") as string;
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const age = formData.get("age") as string;
  const weight_kg = formData.get("weight_kg") as string;
  const height_cm = formData.get("height_cm") as string;
  const exercise_frequency_per_week = formData.get("exercise_frequency_per_week") as string;
  const badminton_level = formData.get("badminton_level") as string;

  // Validation
  const errors: Record<string, string> = {};
  
  if (!name?.trim()) {
    errors.name = "Name is required";
  }
  
  if (!email?.trim()) {
    errors.email = "Email is required";
  }

  if (!age?.trim()) {
    errors.age = "Age is required";
  } else if (isNaN(parseInt(age)) || parseInt(age) < 1 || parseInt(age) > 120) {
    errors.age = "Age must be a number between 1 and 120";
  }

  if (!weight_kg?.trim()) {
    errors.weight_kg = "Weight is required";
  } else if (isNaN(parseFloat(weight_kg)) || parseFloat(weight_kg) <= 0) {
    errors.weight_kg = "Weight must be a positive number";
  }

  if (!height_cm?.trim()) {
    errors.height_cm = "Height is required";
  } else if (isNaN(parseFloat(height_cm)) || parseFloat(height_cm) <= 0) {
    errors.height_cm = "Height must be a positive number";
  }

  if (!exercise_frequency_per_week?.trim()) {
    errors.exercise_frequency_per_week = "Exercise frequency is required";
  } else if (isNaN(parseInt(exercise_frequency_per_week)) || parseInt(exercise_frequency_per_week) < 0 || parseInt(exercise_frequency_per_week) > 14) {
    errors.exercise_frequency_per_week = "Exercise frequency must be between 0 and 14 times per week";
  }

  if (!badminton_level?.trim()) {
    errors.badminton_level = "Badminton level is required";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  try {
    // Update the user with complete profile information
    const existingUser = userQueries.getByClerkId(clerkId);
    if (existingUser) {
      userQueries.update(existingUser.id, {
        name: name.trim(),
        email: email.trim(),
        age: parseInt(age),
        weight_kg: parseFloat(weight_kg),
        height_cm: parseFloat(height_cm),
        exercise_frequency_per_week: parseInt(exercise_frequency_per_week),
        badminton_level: badminton_level as any,
      });
    }

    return redirect("/onboarding/plan-selection");
  } catch (error) {
    return { 
      errors: { 
        form: "Failed to save profile. Please try again." 
      } 
    };
  }
}

export default function Onboarding() {
  const { user } = useUser();
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";
  const [currentStep, setCurrentStep] = useState(1);
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(170);
  const [useKg, setUseKg] = useState(true);
  const [gender, setGender] = useState("");
  const [age, setAge] = useState(25);
  const [isDragging, setIsDragging] = useState(false);
  const [buttonPressed, setButtonPressed] = useState<'plus' | 'minus' | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const buttonPressedRef = useRef<'plus' | 'minus' | null>(null);

  const updateAgeFromPosition = useCallback((clientX: number, clientY: number) => {
    if (!wheelRef.current) return;
    
    const rect = wheelRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const mouseX = clientX - centerX;
    const mouseY = clientY - centerY;
    
    // Check if position is within the interactive circle (accounting for padding)
    const distance = Math.sqrt(mouseX * mouseX + mouseY * mouseY);
    const radius = (rect.width - 48) / 2; // Subtract padding (24px each side)
    
    if (distance <= radius) {
      // Calculate angle from center
      let angle = Math.atan2(mouseY, mouseX);
      // Convert to degrees and normalize to 0-360
      angle = (angle * 180 / Math.PI + 90 + 360) % 360;
      
      // Map angle to age (0° = 10 years, 360° = 100 years)
      const newAge = Math.round(10 + (angle / 360) * 90);
      setAge(Math.max(10, Math.min(100, newAge)));
    }
  }, []);

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    updateAgeFromPosition(event.clientX, event.clientY);
  };

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (isDragging) {
      updateAgeFromPosition(event.clientX, event.clientY);
    }
  }, [isDragging, updateAgeFromPosition]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleTouchStartWheel = (event: React.TouchEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
    const touch = event.touches[0];
    updateAgeFromPosition(touch.clientX, touch.clientY);
  };

  const handleTouchMove = useCallback((event: TouchEvent) => {
    if (isDragging && event.touches.length > 0) {
      event.preventDefault();
      const touch = event.touches[0];
      updateAgeFromPosition(touch.clientX, touch.clientY);
    }
  }, [isDragging, updateAgeFromPosition]);

  const handleTouchEndWheel = useCallback((event: TouchEvent) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  // Add/remove global mouse and touch event listeners
  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleTouchEndWheel, { passive: false });
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEndWheel);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEndWheel]);

  const handleButtonPress = (direction: 'plus' | 'minus') => {
    // Immediate change
    if (direction === 'plus') {
      setAge(prev => Math.min(100, prev + 1));
    } else {
      setAge(prev => Math.max(10, prev - 1));
    }
    
    setButtonPressed(direction);
    buttonPressedRef.current = direction;
    startTimeRef.current = Date.now();
    
    // Start accelerating auto-increment after 1 second
    timeoutRef.current = setTimeout(() => {
      const startAcceleration = () => {
        // Check if button is still pressed using ref
        if (!buttonPressedRef.current) return;
        
        const elapsed = Date.now() - startTimeRef.current;
        // Calculate interval: starts at 300ms, decreases to 100ms over 3 seconds
        const progress = Math.min((elapsed - 1000) / 3000, 1); // 0 to 1 over 3 seconds
        const currentInterval = Math.max(100, 300 - (200 * progress)); // 300ms -> 100ms
        
        setAge(prev => {
          if (buttonPressedRef.current === 'plus') {
            return Math.min(100, prev + 1);
          } else {
            return Math.max(10, prev - 1);
          }
        });
        
        // Schedule next increment with updated interval
        intervalRef.current = setTimeout(startAcceleration, currentInterval);
      };
      
      startAcceleration();
    }, 1000); // Start after 1 second
  };

  const handleButtonRelease = () => {
    setButtonPressed(null);
    buttonPressedRef.current = null;
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    if (intervalRef.current) {
      clearTimeout(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleTouchStart = (direction: 'plus' | 'minus') => (event: React.TouchEvent) => {
    event.preventDefault();
    handleButtonPress(direction);
  };

  const handleTouchEnd = (event: React.TouchEvent) => {
    event.preventDefault();
    handleButtonRelease();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const getAgeCategory = (age: number) => {
    if (age < 18) {
      return {
        title: "Youth Development",
        exercises: ["Basic movements", "Sport fundamentals", "Flexibility training"],
        color: "from-green-500 to-emerald-600",
        bgColor: "from-green-500/20 to-emerald-600/20"
      };
    } else if (age <= 25) {
      return {
        title: "Peak Performance",
        exercises: ["HIIT training", "Heavy lifting", "Competitive sports"],
        color: "from-blue-500 to-indigo-600",
        bgColor: "from-blue-500/20 to-indigo-600/20"
      };
    } else if (age <= 35) {
      return {
        title: "Strength Focus",
        exercises: ["Compound movements", "Endurance training", "Sport performance"],
        color: "from-purple-500 to-violet-600",
        bgColor: "from-purple-500/20 to-violet-600/20"
      };
    } else if (age <= 50) {
      return {
        title: "Functional Fitness",
        exercises: ["Functional movements", "Mobility work", "Injury prevention"],
        color: "from-orange-500 to-amber-600",
        bgColor: "from-orange-500/20 to-amber-600/20"
      };
    } else {
      return {
        title: "Active Lifestyle",
        exercises: ["Low-impact cardio", "Balance training", "Joint mobility"],
        color: "from-rose-500 to-pink-600",
        bgColor: "from-rose-500/20 to-pink-600/20"
      };
    }
  };

  const badmintonLevels = [
    { value: "", label: "Select your level" },
    { value: "beginner", label: "Beginner" },
    { value: "intermediate", label: "Intermediate" },
    { value: "advanced", label: "Advanced" },
    { value: "professional", label: "Professional" },
  ];

  const steps = [
    {
      id: 1,
      title: "Personal Information",
      icon: LuUser,
      description: "Tell us about yourself"
    },
    {
      id: 2,
      title: "Gender",
      icon: LuUser,
      description: "Your gender (optional)"
    },
    {
      id: 3,
      title: "Weight",
      icon: LuActivity,
      description: "Your current weight"
    },
    {
      id: 4,
      title: "Height",
      icon: LuActivity,
      description: "Your height measurement"
    },
    {
      id: 5,
      title: "Experience Level",
      icon: LuTrendingUp,
      description: "Your exercise and badminton experience"
    }
  ];

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 5));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  // Convert between kg and lbs
  const kgToLbs = (kg: number) => kg * 2.20462;
  const lbsToKg = (lbs: number) => lbs / 2.20462;
  
  const displayWeight = useKg ? weight : kgToLbs(weight);
  const minWeight = useKg ? 30 : kgToLbs(30);
  const maxWeight = useKg ? 150 : kgToLbs(150);
  const stepSize = useKg ? 0.5 : 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">


      {/* Form */}
      <main className="px-4 pt-8 pb-24">
        <div className="max-w-2xl mx-auto">
          <div className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            {currentStep === 1 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">How old are you?</h2>
                </div>

                {/* Radial Age Slider */}
                <div className="flex justify-center">
                  <div 
                    ref={wheelRef}
                    className="relative w-80 h-80 cursor-pointer p-6"
                    onMouseDown={handleMouseDown}
                    onTouchStart={handleTouchStartWheel}
                  >
                    {/* Background circle */}
                    <div className="absolute inset-6 rounded-full border-4 border-gray-700/30"></div>
                    
                    {/* Progress arc with shadow and glow effects */}
                    <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                      {/* Shadow/blur layer */}
                      <circle
                        cx="80"
                        cy="80"
                        r="56"
                        fill="none"
                        stroke="url(#ageShadowGradient)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${(age - 10) / 90 * 352} 352`}
                        className={`transition-all ${buttonPressed ? 'duration-150' : 'duration-300'} ease-out opacity-40`}
                        style={{
                          transitionProperty: 'stroke-dasharray',
                          filter: 'blur(4px)'
                        }}
                      />
                      
                      {/* Main progress arc */}
                      <circle
                        cx="80"
                        cy="80"
                        r="56"
                        fill="none"
                        stroke="url(#ageGradient)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${(age - 10) / 90 * 352} 352`}
                        className={`transition-all ${buttonPressed ? 'duration-150' : 'duration-300'} ease-out`}
                        style={{
                          transitionProperty: 'stroke-dasharray',
                          filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.5))'
                        }}
                      />
                      
                      {/* Inner highlight */}
                      <circle
                        cx="80"
                        cy="80"
                        r="56"
                        fill="none"
                        stroke="url(#ageHighlightGradient)"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={`${(age - 10) / 90 * 352} 352`}
                        className={`transition-all ${buttonPressed ? 'duration-150' : 'duration-300'} ease-out opacity-60`}
                        style={{
                          transitionProperty: 'stroke-dasharray'
                        }}
                      />
                      
                      <defs>
                        {/* Main gradient */}
                        <linearGradient id="ageGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="rgb(99 102 241)" />
                          <stop offset="50%" stopColor="rgb(124 58 237)" />
                          <stop offset="100%" stopColor="rgb(139 92 246)" />
                        </linearGradient>
                        
                        {/* Shadow gradient (darker) */}
                        <linearGradient id="ageShadowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="rgb(67 56 202)" />
                          <stop offset="50%" stopColor="rgb(88 28 135)" />
                          <stop offset="100%" stopColor="rgb(109 40 217)" />
                        </linearGradient>
                        
                        {/* Highlight gradient (lighter) */}
                        <linearGradient id="ageHighlightGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="rgb(165 180 252)" />
                          <stop offset="50%" stopColor="rgb(196 181 253)" />
                          <stop offset="100%" stopColor="rgb(221 214 254)" />
                        </linearGradient>
                      </defs>
                    </svg>
                    
                    {/* Center content */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <div className="text-4xl font-bold text-white mb-2 transition-all duration-150 ease-out">{age}</div>
                        <div className="text-sm text-gray-300 mb-1">years old</div>
                        <div className={`text-xs font-medium bg-gradient-to-r ${getAgeCategory(age).color} bg-clip-text text-transparent`}>
                          {getAgeCategory(age).title}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fine tune controls */}
                <div className="flex items-center justify-center space-x-6">
                  <button
                    type="button"
                    onMouseDown={() => handleButtonPress('minus')}
                    onMouseUp={handleButtonRelease}
                    onMouseLeave={handleButtonRelease}
                    onTouchStart={handleTouchStart('minus')}
                    onTouchEnd={handleTouchEnd}
                    className={`w-12 h-12 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 ${buttonPressed === 'minus' ? 'scale-95' : ''}`}
                  >
                    <span className="text-xl font-bold leading-none">−</span>
                  </button>
                  <div className="w-16"></div>
                  <button
                    type="button"
                    onMouseDown={() => handleButtonPress('plus')}
                    onMouseUp={handleButtonRelease}
                    onMouseLeave={handleButtonRelease}
                    onTouchStart={handleTouchStart('plus')}
                    onTouchEnd={handleTouchEnd}
                    className={`w-12 h-12 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 ${buttonPressed === 'plus' ? 'scale-95' : ''}`}
                  >
                    <span className="text-xl font-bold leading-none">+</span>
                  </button>
                </div>

                {/* Hidden input for form submission */}
                <input type="hidden" name="age" value={age} />

              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">What is your gender?</h2>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                    {[
                      { 
                        value: "male", 
                        label: "Male",
                        visual: (
                          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-2 border-blue-400/30 flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full bg-blue-400 relative">
                              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-blue-300"></div>
                            </div>
                          </div>
                        )
                      },
                      { 
                        value: "female", 
                        label: "Female",
                        visual: (
                          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-pink-500/20 to-rose-600/20 border-2 border-pink-400/30 flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full bg-pink-400 relative">
                              <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-4 bg-pink-300 rounded-b"></div>
                            </div>
                          </div>
                        )
                      },
                      { 
                        value: "non-binary", 
                        label: "Non-binary",
                        visual: (
                          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-600/20 border-2 border-purple-400/30 flex items-center justify-center">
                            <LuUsers className="w-8 h-8 text-purple-300" />
                          </div>
                        )
                      },
                      { 
                        value: "other", 
                        label: "Other",
                        visual: (
                          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-gray-500/20 to-gray-600/20 border-2 border-gray-400/30 flex items-center justify-center">
                            <LuUserCheck className="w-8 h-8 text-gray-300" />
                          </div>
                        )
                      },
                    ].map((option) => (
                      <label key={option.value} className="cursor-pointer">
                        <input
                          type="radio"
                          name="gender_radio"
                          value={option.value}
                          checked={gender === option.value}
                          onChange={(e) => setGender(e.target.value)}
                          className="sr-only peer"
                        />
                        <div className="p-6 rounded-xl border-2 border-gray-600/30 bg-gray-800/30 hover:bg-gray-700/30 peer-checked:border-indigo-400/50 peer-checked:bg-indigo-500/10 transition-all duration-200 text-center">
                          {option.visual}
                          <span className="text-gray-200 font-medium">{option.label}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">What is your current weight?</h2>
                </div>

                <div className="space-y-8">
                  {/* Unit Toggle */}
                  <div className="flex justify-center mb-6">
                    <div className="inline-flex items-center bg-gray-800/50 rounded-xl p-1 border border-gray-600/30">
                      <button
                        type="button"
                        onClick={() => setUseKg(true)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                          useKg 
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                            : 'text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        KG
                      </button>
                      <button
                        type="button"
                        onClick={() => setUseKg(false)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                          !useKg 
                            ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                            : 'text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        LBS
                      </button>
                    </div>
                  </div>

                  {/* Weight Display */}
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-2 border-indigo-400/30 mb-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
                          {Math.round(displayWeight * 10) / 10}
                        </div>
                        <div className="text-sm text-gray-400 mt-1">{useKg ? 'kg' : 'lbs'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Custom Slider */}
                  <div className="relative px-4">
                    <input
                      type="range"
                      min={minWeight}
                      max={maxWeight}
                      step={stepSize}
                      value={displayWeight}
                      onChange={(e) => {
                        const newDisplayWeight = parseFloat(e.target.value);
                        setWeight(useKg ? newDisplayWeight : lbsToKg(newDisplayWeight));
                      }}
                      className="weight-slider w-full h-3 bg-gradient-to-r from-gray-700 to-gray-600 rounded-full appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, 
                          rgb(99 102 241) 0%, 
                          rgb(139 92 246) ${((displayWeight - minWeight) / (maxWeight - minWeight)) * 100}%, 
                          rgb(55 65 81) ${((displayWeight - minWeight) / (maxWeight - minWeight)) * 100}%, 
                          rgb(55 65 81) 100%)`
                      }}
                    />
                    
                    {/* Weight markers */}
                    <div className="flex justify-between text-xs text-gray-500 mt-2 px-1">
                      <span>{useKg ? '30kg' : '66lbs'}</span>
                      <span className="text-gray-400">{useKg ? '90kg' : '198lbs'}</span>
                      <span>{useKg ? '150kg' : '330lbs'}</span>
                    </div>
                  </div>

                  {/* Fine tune buttons */}
                  <div className="flex items-center justify-center space-x-6">
                    <button
                      type="button"
                      onClick={() => setWeight(prev => Math.max(30, prev - stepSize))}
                      className="group relative w-14 h-14 rounded-xl bg-gradient-to-br from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 border border-gray-500/30"
                    >
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/10 to-transparent opacity-50"></div>
                      <span className="relative text-2xl font-bold leading-none">−</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeight(prev => Math.min(150, prev + stepSize))}
                      className="group relative w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 border border-indigo-400/30"
                    >
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent opacity-60"></div>
                      <span className="relative text-2xl font-bold leading-none">+</span>
                    </button>
                  </div>
                </div>

              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">What is your height?</h2>
                </div>

                <MeasurementSlider
                  value={height}
                  onChange={setHeight}
                  type="height"
                />

              </div>
            )}

            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">Experience Level</h2>
                  <p className="text-gray-400">Tell us about your exercise habits and badminton experience</p>
                </div>

                <InputGroup label="Exercise Frequency per Week" name="exercise_frequency_per_week" required error={actionData?.errors?.exercise_frequency_per_week}>
                  <Input
                    type="number"
                    id="exercise_frequency_per_week"
                    name="exercise_frequency_per_week"
                    placeholder="e.g., 3"
                    min="0"
                    max="14"
                    error={actionData?.errors?.exercise_frequency_per_week}
                  />
                </InputGroup>

                <InputGroup label="Badminton Level" name="badminton_level" required error={actionData?.errors?.badminton_level}>
                  <Select id="badminton_level" name="badminton_level" error={actionData?.errors?.badminton_level}>
                    {badmintonLevels.map(level => (
                      <Option key={level.value} value={level.value}>{level.label}</Option>
                    ))}
                  </Select>
                </InputGroup>

              </div>
            )}
          </div>
          
          {/* Fixed bottom navigation */}
          <div className="fixed bottom-0 left-0 right-0 p-4">
            <div className="max-w-2xl mx-auto flex justify-between items-center">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="text-gray-400 hover:text-gray-200 hover:underline transition-colors"
                >
                  Back
                </button>
              ) : (
                <div></div>
              )}
              
              {currentStep < 5 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Next
                </button>
              ) : (
                <Form method="post" className="inline">
                  <input type="hidden" name="clerk_id" value={user?.id || ""} />
                  <input type="hidden" name="name" value={user?.fullName || user?.firstName || ""} />
                  <input type="hidden" name="email" value={user?.primaryEmailAddress?.emailAddress || ""} />
                  <input type="hidden" name="age" value={age} />
                  <input type="hidden" name="gender" value={gender} />
                  <input type="hidden" name="weight_kg" value={weight} />
                  <input type="hidden" name="height_cm" value={height} />
                  <SubmitButton isSubmitting={isSubmitting} loadingText="Saving Profile...">
                    Complete Profile
                  </SubmitButton>
                </Form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}