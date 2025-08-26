import { sessionQueries, planQueries } from "~/db/queries";
import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { LuChevronLeft } from "react-icons/lu";
import {
  FormContainer,
  InputGroup,
  Input,
  Select,
  Option,
  FormError,
  SubmitButton,
  DatePicker,
  InfoCard,
  ButtonGroup,
} from "~/components/form";

export function meta() {
  return [
    { title: "New Workout Session - Exercise Tracker" },
    { name: "description", content: "Create a new workout session" },
  ];
}

export default function NewSession() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedWorkoutId = searchParams.get("plan_id");
  
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    plan_id: preselectedWorkoutId || "",
    name: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        const data = await planQueries.getAll();
        setWorkouts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Failed to load workouts:', error);
        setWorkouts([]);
      }
    };

    loadPlans();
  }, []);

  useEffect(() => {
    if (preselectedWorkoutId) {
      setFormData(prev => ({ ...prev, plan_id: preselectedWorkoutId }));
    }
  }, [preselectedWorkoutId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validation
    const newErrors: Record<string, string> = {};
    if (!formData.plan_id?.trim()) {
      newErrors.plan_id = "Workout plan is required";
    }
    if (!formData.name?.trim()) {
      newErrors.name = "Session name is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      await sessionQueries.create({
        plan_id: parseInt(formData.plan_id),
        name: formData.name.trim(),
      });

      navigate("/sessions");
    } catch (error) {
      console.error("Failed to create workout session:", error);
      setErrors({
        form: "Failed to create workout session. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Common session types for badminton training
  const sessionTypes = [
    "Explosive Power & Agility",
    "Core Strength & Stability",
    "Active Recovery",
    "Flexibility & Mobility",
    "Badminton Footwork",
    "Custom Session",
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a
            href="/sessions"
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to workout sessions"
          >
            <LuChevronLeft className="w-5 h-5" />
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
            New Workout Session
          </h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <form onSubmit={handleSubmit} className="space-y-6">
            <FormError error={errors?.form} />

            <InputGroup
              name="plan_id"
              label="Workout Plan *"
              error={errors?.plan_id}
            >
              <Select
                name="plan_id"
                value={formData.plan_id}
                onChange={handleInputChange}
                error={errors?.plan_id}
              >
                <Option value="">Select a workout plan</Option>
                {workouts.map((workout: any) => (
                  <Option key={workout.id} value={workout.id}>
                    {workout.name}
                  </Option>
                ))}
              </Select>
            </InputGroup>

            <InputGroup label="Session Name *" error={errors?.name}>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Monday Morning Explosive Power"
                error={errors?.name}
              />

              {/* Quick Name Options */}
              <div className="mt-2">
                <p className="text-xs text-gray-400 mb-2">Quick options:</p>
                <div className="flex flex-wrap gap-2">
                  {sessionTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, name: type }));
                        // Clear error when user selects a quick option
                        if (errors.name) {
                          setErrors(prev => ({ ...prev, name: '' }));
                        }
                      }}
                      className="px-3 py-1 bg-white/10 text-gray-300 text-xs rounded-full hover:bg-white/20 hover:text-white transition-all border border-white/20"
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </InputGroup>

            <InfoCard title="Session Planning Tips" variant="info">
              <ul className="text-indigo-200 text-sm space-y-1 list-disc list-inside">
                <li>
                  Schedule 3-4 structured sessions per week for optimal results
                </li>
                <li>Allow rest days between high-intensity sessions</li>
                <li>
                  Plan sessions around your badminton games and tournaments
                </li>
                <li>Consider morning sessions for consistency and energy</li>
              </ul>
            </InfoCard>

            <SubmitButton
              isSubmitting={isSubmitting}
              loadingText="Creating Session..."
            >
              Create Session
            </SubmitButton>

            <InfoCard title="Next Steps">
              <p className="text-gray-300 text-sm leading-relaxed">
                After creating this session, you can:
              </p>
              <ol className="text-gray-300 text-sm mt-2 space-y-1 list-decimal list-inside">
                <li>Add specific exercises to this session</li>
                <li>Set target reps, duration, and rest times</li>
                <li>Track your performance during the workout</li>
                <li>Mark the session as complete when finished</li>
              </ol>
            </InfoCard>
          </form>
        </FormContainer>
      </main>
    </div>
  );
}
