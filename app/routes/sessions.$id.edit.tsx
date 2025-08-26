import { sessionQueries, planQueries } from "~/db/queries";
import { useParams, useNavigate } from "react-router";
import { useState, useEffect } from "react";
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
import { type Plan } from "~/db/types";

export function meta() {
  return [
    { title: `Edit Workout Session - Exercise Tracker` },
    { name: "description", content: "Edit workout session details" },
  ];
}

export default function EditSession() {
  const params = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [workouts, setWorkouts] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionData, setActionData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ plan_id: "", name: "" });

  // Load session and workouts data
  useEffect(() => {
    const loadData = async () => {
      const sessionId = parseInt(params.id!);
      if (isNaN(sessionId)) {
        setLoading(false);
        return;
      }

      try {
        const sessionData = await sessionQueries.getById(sessionId);
        const workoutsData = await planQueries.getAll();

        if (!sessionData) {
          setSession(null);
        } else {
          setSession(sessionData);
          setFormData({
            plan_id: sessionData.plan_id.toString(),
            name: sessionData.name,
          });
        }

        setWorkouts(Array.isArray(workoutsData) ? workoutsData : []);
      } catch (error) {
        console.error("Error loading session data:", error);
        setSession(null);
        setWorkouts([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [params.id]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (actionData?.errors?.[name]) {
      setActionData((prev) => ({
        ...prev,
        errors: { ...prev?.errors, [name]: "" },
      }));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sessionId = parseInt(params.id!);
    setIsSubmitting(true);
    setActionData(null);

    try {
      const planId = formData.plan_id;
      const name = formData.name;

      // Validation
      const errors: Record<string, string> = {};

      if (!planId?.trim()) {
        errors.plan_id = "Workout plan is required";
      }

      if (!name?.trim()) {
        errors.name = "Session name is required";
      }

      if (Object.keys(errors).length > 0) {
        setActionData({ errors });
        return;
      }

      // Verify session exists
      const existingSession = await sessionQueries.getById(sessionId);
      if (!existingSession) {
        setActionData({ errors: { form: "Workout session not found" } });
        return;
      }

      // Update the session
      await sessionQueries.update(sessionId, {
        plan_id: parseInt(planId),
        name: name.trim(),
      });

      // Navigate back to sessions list
      navigate("/sessions");
    } catch (error) {
      setActionData({
        errors: {
          form: "Failed to update workout session. Please try again.",
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Session not found
      </div>
    );
  }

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
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-4 flex items-center">
          <a
            href="/sessions"
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to workout sessions"
          >
            <LuChevronLeft className="w-5 h-5" />
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
            Edit Workout Session
          </h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <form onSubmit={handleFormSubmit} className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            <InputGroup
              label="Workout Plan *"
              error={actionData?.errors?.plan_id}
            >
              <Select
                name="plan_id"
                value={formData.plan_id}
                onChange={handleInputChange}
                error={actionData?.errors?.plan_id}
              >
                <Option value="">Select a workout plan</Option>
                {workouts.map((workout: any) => (
                  <Option key={workout.id} value={workout.id}>
                    {workout.name}
                  </Option>
                ))}
              </Select>
            </InputGroup>

            <InputGroup label="Session Name *" error={actionData?.errors?.name}>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Monday Morning Explosive Power"
                error={actionData?.errors?.name}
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
                        setFormData((prev) => ({ ...prev, name: type }));
                        // Clear error when user selects a quick option
                        if (actionData?.errors?.name) {
                          setActionData((prev) => ({
                            ...prev,
                            errors: { ...prev?.errors, name: "" },
                          }));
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

            <InfoCard title="Session Information">
              <div className="text-sm text-gray-300 space-y-1">
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span>
                    {new Date(session.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Workout Plan:</span>
                  <span className="font-medium">{session.plan_name}</span>
                </div>
              </div>
            </InfoCard>

            <SubmitButton
              isSubmitting={isSubmitting}
              loadingText="Updating Session..."
            >
              Update Session
            </SubmitButton>
          </form>
        </FormContainer>
      </main>
    </div>
  );
}
