import type { Route } from "./+types/onboarding";
import { userQueries } from "~/db/queries";
import { Form, redirect, useActionData, useNavigation } from "react-router";
import React, { useState, useRef, useCallback, useEffect } from "react";
import { useUser } from "@clerk/react-router";
import { FormContainer, InputGroup, Input, Select, Option, FormError, SubmitButton } from "~/components/form";
import { LuUser, LuActivity, LuTrendingUp, LuUsers, LuUserCheck, LuPlay, LuTarget, LuZap, LuTrophy } from "react-icons/lu";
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
  const [currentStep, setCurrentStep] = useState(0);
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(170);
  const [gender, setGender] = useState("");
  const [age, setAge] = useState(25);
  const [isDragging, setIsDragging] = useState(false);
  const [buttonPressed, setButtonPressed] = useState<'plus' | 'minus' | null>(null);
  const [currentBenefit, setCurrentBenefit] = useState(0);
  const [badmintonLevel, setBadmintonLevel] = useState("beginner");
  const [exerciseFrequency, setExerciseFrequency] = useState(3);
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

  const benefits = [
    {
      title: "Smart Recommendations",
      description: "Get exercise plans tailored to your fitness level",
      icon: LuTrendingUp,
      color: "from-green-500/20 to-emerald-600/20",
      iconColor: "text-green-300",
      borderColor: "border-green-400/20"
    },
    {
      title: "Perfect Tracking",
      description: "Monitor progress with metrics that matter to you",
      icon: LuActivity,
      color: "from-blue-500/20 to-indigo-600/20",
      iconColor: "text-blue-300",
      borderColor: "border-blue-400/20"
    },
    {
      title: "Personalized Goals",
      description: "Set targets that align with your lifestyle",
      icon: LuUsers,
      color: "from-purple-500/20 to-pink-600/20",
      iconColor: "text-purple-300",
      borderColor: "border-purple-400/20"
    }
  ];

  // Auto-cycle through benefits
  useEffect(() => {
    if (currentStep === 0) {
      const interval = setInterval(() => {
        setCurrentBenefit(prev => (prev + 1) % benefits.length);
      }, 3000);
      
      return () => clearInterval(interval);
    }
  }, [currentStep, benefits.length]);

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
      id: 0,
      title: "Welcome",
      icon: LuUser,
      description: "Let's get started"
    },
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
      title: "Height",
      icon: LuActivity,
      description: "Your height measurement"
    },
    {
      id: 4,
      title: "Weight",
      icon: LuActivity,
      description: "Your current weight"
    },
    {
      id: 5,
      title: "Badminton Level",
      icon: LuTrendingUp,
      description: "Your badminton experience"
    },
    {
      id: 6,
      title: "Exercise Frequency",
      icon: LuActivity,
      description: "How often do you exercise"
    }
  ];

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 6));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900">


      {/* Form */}
      <main className="px-4 pt-8 pb-24">
        <div className="max-w-2xl mx-auto">
          <div className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            {currentStep === 0 && (
              <div className="text-center space-y-8 max-w-2xl mx-auto">
                {/* Hero Visual */}
                <div className="relative">
                  <div 
                    className="w-32 h-32 mx-auto rounded-full border-4 border-indigo-400/30 flex items-center justify-center mb-8"
                    style={{
                      background: 'radial-gradient(circle at center, rgba(99, 102, 241, 0.2) 0%, rgba(67, 56, 202, 0.3) 70%, rgba(55, 48, 163, 0.4) 100%)'
                    }}
                  >
                    <LuTrendingUp className="w-16 h-16 text-indigo-300" />
                  </div>
                  
                  {/* Floating icons */}
                  <div className="absolute -top-4 -left-8 w-12 h-12 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-600/20 border border-purple-400/20 flex items-center justify-center">
                    <LuActivity className="w-6 h-6 text-purple-300" />
                  </div>
                  <div className="absolute -top-2 -right-6 w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-400/20 flex items-center justify-center">
                    <LuUser className="w-5 h-5 text-blue-300" />
                  </div>
                </div>

                {/* Title & Description */}
                <div className="space-y-4">
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
                    Let's personalize your experience
                  </h1>
                  <p className="text-base text-gray-300 leading-relaxed mt-2">
                    We'll ask a few quick questions to tailor the app to your fitness goals and preferences.
                  </p>
                </div>

                {/* Benefits Slideshow */}
                <div className="h-32 flex items-center justify-center">
                  <div className="text-center space-y-4 transition-all duration-500 ease-in-out">
                    <div className={`w-8 h-8 mx-auto rounded-full bg-gradient-to-br ${benefits[currentBenefit].color} border ${benefits[currentBenefit].borderColor} flex items-center justify-center transition-all duration-500 transform`}>
                      {React.createElement(benefits[currentBenefit].icon, { 
                        className: `w-4 h-4 ${benefits[currentBenefit].iconColor} transition-all duration-500` 
                      })}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xl font-semibold text-gray-200 transition-all duration-500">
                        {benefits[currentBenefit].title}
                      </h3>
                      <p className="text-gray-400 transition-all duration-500 max-w-md mx-auto">
                        {benefits[currentBenefit].description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress indicators */}
                <div className="flex justify-center space-x-2">
                  {benefits.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentBenefit(index)}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === currentBenefit 
                          ? 'bg-indigo-400 w-6' 
                          : 'bg-gray-600 hover:bg-gray-500'
                      }`}
                    />
                  ))}
                </div>

              </div>
            )}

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
                    <div 
                      className="absolute inset-6 rounded-full border-4 border-gray-700/30"
                      style={{
                        background: 'radial-gradient(circle at center, rgba(55, 65, 81, 0.4) 0%, rgba(31, 41, 55, 0.6) 50%, rgba(17, 24, 39, 0.8) 100%)'
                      }}
                    ></div>
                    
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
                          <stop offset="0%" stopColor="rgb(34 197 94)" />
                          <stop offset="50%" stopColor="rgb(59 130 246)" />
                          <stop offset="100%" stopColor="rgb(168 85 247)" />
                        </linearGradient>
                        
                        {/* Shadow gradient (darker) */}
                        <linearGradient id="ageShadowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="rgb(21 128 61)" />
                          <stop offset="50%" stopColor="rgb(37 99 235)" />
                          <stop offset="100%" stopColor="rgb(126 34 206)" />
                        </linearGradient>
                        
                        {/* Highlight gradient (lighter) */}
                        <linearGradient id="ageHighlightGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="rgb(134 239 172)" />
                          <stop offset="50%" stopColor="rgb(147 197 253)" />
                          <stop offset="100%" stopColor="rgb(196 181 253)" />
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

                <div 
                  className="space-y-6"
                  style={{
                    background: 'radial-gradient(circle at center, rgba(0, 0, 0, 0.3) 0%, transparent 70%)'
                  }}
                >
                  <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                    {[
                      { 
                        value: "male", 
                        label: "Male",
                        visual: (
                          <div 
                            className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-blue-400/30 flex items-center justify-center transition-all duration-300 group-hover:border-blue-300/50"
                            style={{
                              background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.3) 70%, rgba(29, 78, 216, 0.4) 100%)'
                            }}
                          >
                            <div className="w-8 h-8 rounded-full bg-blue-400 relative transition-all duration-300 group-hover:bg-blue-300">
                              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-blue-300 transition-all duration-300 group-hover:bg-blue-200"></div>
                            </div>
                          </div>
                        )
                      },
                      { 
                        value: "female", 
                        label: "Female",
                        visual: (
                          <div 
                            className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-pink-400/30 flex items-center justify-center transition-all duration-300 group-hover:border-pink-300/50"
                            style={{
                              background: 'radial-gradient(circle at center, rgba(236, 72, 153, 0.2) 0%, rgba(219, 39, 119, 0.3) 70%, rgba(190, 24, 93, 0.4) 100%)'
                            }}
                          >
                            <div className="w-8 h-8 rounded-full bg-pink-400 relative transition-all duration-300 group-hover:bg-pink-300">
                              <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-4 bg-pink-300 rounded-b transition-all duration-300 group-hover:bg-pink-200"></div>
                            </div>
                          </div>
                        )
                      },
                      { 
                        value: "non-binary", 
                        label: "Non-binary",
                        visual: (
                          <div 
                            className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-purple-400/30 flex items-center justify-center transition-all duration-300 group-hover:border-purple-300/50"
                            style={{
                              background: 'radial-gradient(circle at center, rgba(168, 85, 247, 0.2) 0%, rgba(147, 51, 234, 0.3) 70%, rgba(126, 34, 206, 0.4) 100%)'
                            }}
                          >
                            <LuUsers className="w-8 h-8 text-purple-300 transition-all duration-300 group-hover:text-purple-200 group-hover:scale-110" />
                          </div>
                        )
                      },
                      { 
                        value: "other", 
                        label: "Other",
                        visual: (
                          <div 
                            className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-gray-400/30 flex items-center justify-center transition-all duration-300 group-hover:border-gray-300/50"
                            style={{
                              background: 'radial-gradient(circle at center, rgba(107, 114, 128, 0.2) 0%, rgba(75, 85, 99, 0.3) 70%, rgba(55, 65, 81, 0.4) 100%)'
                            }}
                          >
                            <LuUserCheck className="w-8 h-8 text-gray-300 transition-all duration-300 group-hover:text-gray-200 group-hover:scale-110" />
                          </div>
                        )
                      },
                    ].map((option) => (
                      <label key={option.value} className="cursor-pointer group">
                        <input
                          type="radio"
                          name="gender_radio"
                          value={option.value}
                          checked={gender === option.value}
                          onChange={(e) => setGender(e.target.value)}
                          className="sr-only peer"
                        />
                        <div className="p-6 rounded-xl border-2 border-gray-600/30 bg-gray-800/30 hover:bg-gray-700/30 peer-checked:border-indigo-400/50 peer-checked:bg-indigo-500/10 peer-checked:scale-105 peer-checked:shadow-lg peer-checked:shadow-indigo-500/20 transition-all duration-300 ease-out text-center transform hover:scale-102">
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
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">What is your height?</h2>
                </div>

                <MeasurementSlider
                  value={height}
                  onChange={setHeight}
                  type="height"
                />

              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">What is your current weight?</h2>
                </div>

                <MeasurementSlider
                  value={weight}
                  onChange={setWeight}
                  type="weight"
                />

                {/* BMI Display */}
                <div className="text-center">
                  <div className="inline-flex items-center space-x-3 px-6 py-3 rounded-xl bg-gray-800/30 border border-gray-600/30">
                    <div className="text-sm text-gray-400">BMI:</div>
                    <div className="text-lg font-semibold text-gray-200">
                      {((weight / Math.pow(height / 100, 2))).toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {(() => {
                        const bmi = weight / Math.pow(height / 100, 2);
                        if (bmi < 18.5) return "Underweight";
                        if (bmi < 25) return "Normal";
                        if (bmi < 30) return "Overweight";
                        return "Obese";
                      })()}
                    </div>
                  </div>
                </div>

              </div>
            )}

            {currentStep === 5 && (
              <div className="space-y-6">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">What's your badminton level?</h2>
                </div>

                <div 
                  className="space-y-6"
                  style={{
                    background: 'radial-gradient(circle at center, rgba(0, 0, 0, 0.3) 0%, transparent 70%)'
                  }}
                >
                  <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
                    {[
                      { 
                        value: "beginner", 
                        label: "Beginner",
                        description: "New to the game",
                        visual: (
                          <div 
                            className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-green-400/30 flex items-center justify-center transition-all duration-300 group-hover:border-green-300/50"
                            style={{
                              background: 'radial-gradient(circle at center, rgba(34, 197, 94, 0.2) 0%, rgba(22, 163, 74, 0.3) 70%, rgba(21, 128, 61, 0.4) 100%)'
                            }}
                          >
                            <LuPlay className="w-8 h-8 text-green-300 transition-all duration-300 group-hover:text-green-200 group-hover:scale-110" />
                          </div>
                        )
                      },
                      { 
                        value: "intermediate", 
                        label: "Intermediate",
                        description: "Some experience",
                        visual: (
                          <div 
                            className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-blue-400/30 flex items-center justify-center transition-all duration-300 group-hover:border-blue-300/50"
                            style={{
                              background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.3) 70%, rgba(29, 78, 216, 0.4) 100%)'
                            }}
                          >
                            <LuTarget className="w-8 h-8 text-blue-300 transition-all duration-300 group-hover:text-blue-200 group-hover:scale-110" />
                          </div>
                        )
                      },
                      { 
                        value: "advanced", 
                        label: "Advanced",
                        description: "Skilled player",
                        visual: (
                          <div 
                            className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-purple-400/30 flex items-center justify-center transition-all duration-300 group-hover:border-purple-300/50"
                            style={{
                              background: 'radial-gradient(circle at center, rgba(168, 85, 247, 0.2) 0%, rgba(147, 51, 234, 0.3) 70%, rgba(126, 34, 206, 0.4) 100%)'
                            }}
                          >
                            <LuZap className="w-8 h-8 text-purple-300 transition-all duration-300 group-hover:text-purple-200 group-hover:scale-110" />
                          </div>
                        )
                      },
                      { 
                        value: "professional", 
                        label: "Professional",
                        description: "Expert level",
                        visual: (
                          <div 
                            className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-orange-400/30 flex items-center justify-center transition-all duration-300 group-hover:border-orange-300/50"
                            style={{
                              background: 'radial-gradient(circle at center, rgba(251, 146, 60, 0.2) 0%, rgba(249, 115, 22, 0.3) 70%, rgba(234, 88, 12, 0.4) 100%)'
                            }}
                          >
                            <LuTrophy className="w-8 h-8 text-orange-300 transition-all duration-300 group-hover:text-orange-200 group-hover:scale-110" />
                          </div>
                        )
                      },
                    ].map((option) => (
                      <label key={option.value} className="cursor-pointer group">
                        <input
                          type="radio"
                          name="badminton_level_radio"
                          value={option.value}
                          checked={badmintonLevel === option.value}
                          onChange={(e) => setBadmintonLevel(e.target.value)}
                          className="sr-only peer"
                        />
                        <div className="p-6 rounded-xl border-2 border-gray-600/30 bg-gray-800/30 hover:bg-gray-700/30 peer-checked:border-indigo-400/50 peer-checked:bg-indigo-500/10 peer-checked:scale-105 peer-checked:shadow-lg peer-checked:shadow-indigo-500/20 transition-all duration-300 ease-out text-center transform hover:scale-102">
                          {option.visual}
                          <span className="text-gray-200 font-medium block">{option.label}</span>
                          <span className="text-gray-400 text-sm">{option.description}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Hidden input for form submission */}
                <input type="hidden" name="badminton_level" value={badmintonLevel} />

              </div>
            )}

            {currentStep === 6 && (
              <div className="space-y-8">
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-semibold text-gray-100 mb-2">How often do you exercise?</h2>
                  <p className="text-gray-400">Sessions per week</p>
                </div>

                {/* Visual Frequency Selector */}
                <div className="flex justify-center">
                  <div className="relative w-80 h-80 p-6">
                    {/* Background circle */}
                    <div 
                      className="absolute inset-6 rounded-full border-4 border-gray-700/30"
                      style={{
                        background: 'radial-gradient(circle at center, rgba(55, 65, 81, 0.4) 0%, rgba(31, 41, 55, 0.6) 50%, rgba(17, 24, 39, 0.8) 100%)'
                      }}
                    ></div>
                    
                    {/* Progress arc */}
                    <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                      <circle
                        cx="80"
                        cy="80"
                        r="56"
                        fill="none"
                        stroke="url(#frequencyGradient)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={`${(exerciseFrequency / 7) * 352} 352`}
                        className="transition-all duration-300 ease-out"
                        style={{
                          transitionProperty: 'stroke-dasharray',
                          filter: 'drop-shadow(0 0 8px rgba(34, 197, 94, 0.5))'
                        }}
                      />
                      
                      <defs>
                        <linearGradient id="frequencyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="rgb(34 197 94)" />
                          <stop offset="50%" stopColor="rgb(59 130 246)" />
                          <stop offset="100%" stopColor="rgb(168 85 247)" />
                        </linearGradient>
                      </defs>
                    </svg>
                    
                    {/* Center content */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-5xl font-bold text-white mb-2">{exerciseFrequency}</div>
                        <div className="text-sm text-gray-300">times per week</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {exerciseFrequency === 0 ? "Just starting" :
                           exerciseFrequency <= 2 ? "Light activity" :
                           exerciseFrequency <= 4 ? "Moderate routine" :
                           exerciseFrequency <= 6 ? "Active lifestyle" :
                           "High intensity"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Slider control */}
                <div className="max-w-md mx-auto px-4">
                  <input
                    type="range"
                    min="0"
                    max="7"
                    step="1"
                    value={exerciseFrequency}
                    onChange={(e) => setExerciseFrequency(parseInt(e.target.value))}
                    className="w-full h-3 bg-gradient-to-r from-gray-700 to-gray-600 rounded-full appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, 
                        rgb(34 197 94) 0%, 
                        rgb(59 130 246) ${(exerciseFrequency / 7) * 100}%, 
                        rgb(55 65 81) ${(exerciseFrequency / 7) * 100}%, 
                        rgb(55 65 81) 100%)`
                    }}
                  />
                  
                  {/* Markers */}
                  <div className="flex justify-between text-xs text-gray-500 mt-2">
                    <span>0</span>
                    <span className="text-gray-400">3.5</span>
                    <span>7</span>
                  </div>
                </div>


                {/* Hidden input for form submission */}
                <input type="hidden" name="exercise_frequency_per_week" value={exerciseFrequency} />

              </div>
            )}
          </div>
          
          {/* Fixed bottom navigation */}
          <div className="fixed bottom-0 left-0 right-0 p-4">
            <div className="max-w-2xl mx-auto flex justify-between items-center">
              {currentStep > 0 ? (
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
              
              {currentStep < 6 ? (
                currentStep === 0 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 active:scale-95"
                  >
                    Get Started
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25 active:scale-95"
                  >
                    Next
                  </button>
                )
              ) : (
                <Form method="post" className="inline">
                  <input type="hidden" name="clerk_id" value={user?.id || ""} />
                  <input type="hidden" name="name" value={user?.fullName || user?.firstName || ""} />
                  <input type="hidden" name="email" value={user?.primaryEmailAddress?.emailAddress || ""} />
                  <input type="hidden" name="age" value={age} />
                  <input type="hidden" name="gender" value={gender} />
                  <input type="hidden" name="weight_kg" value={weight} />
                  <input type="hidden" name="height_cm" value={height} />
                  <input type="hidden" name="badminton_level" value={badmintonLevel} />
                  <input type="hidden" name="exercise_frequency_per_week" value={exerciseFrequency} />
                  <SubmitButton isSubmitting={isSubmitting} loadingText="Saving Profile..." variant="gradient">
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