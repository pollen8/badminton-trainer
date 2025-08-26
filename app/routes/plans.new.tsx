import { planQueries } from "~/db/queries";
import { useState } from "react";
import { useNavigate } from "react-router";
import { LuChevronLeft } from "react-icons/lu";
import {
  FormContainer,
  InputGroup,
  Input,
  Textarea,
  FormError,
  SubmitButton,
  InfoCard,
  Checkbox,
} from "~/components/form";

export function meta() {
  return [
    { title: "New Plan - Exercise Tracker" },
    { name: "description", content: "Create a new plan plan" },
  ];
}

export default function NewPlan() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    published: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validation
    const newErrors: Record<string, string> = {};
    if (!formData.name?.trim()) {
      newErrors.name = "Plan name is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await planQueries.create({
        name: formData.name.trim(),
        description: formData.description?.trim() || undefined,
        published: formData.published,
      });
      console.log("Created plan", res);
      navigate("/plans");
    } catch (error) {
      console.error("Failed to create plan:", error);
      setErrors({
        form: "Failed to create plan. Please try again.",
      });
    } finally {
      console.log("fainlly done");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a
            href="/plans"
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to plans"
          >
            <LuChevronLeft className="w-5 h-5" />
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
            New Plan
          </h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <form onSubmit={handleSubmit} className="space-y-6">
            <FormError error={errors?.form} />

            <InputGroup
              label="Plan Name"
              name="name"
              required
              error={errors?.name}
            >
              <Input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Badminton Training Week 1"
                error={errors?.name}
              />
            </InputGroup>

            <InputGroup
              label="Description"
              name="description"
              helpText="Optional: Add details about the focus, intensity, or specific goals for this week."
            >
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                placeholder="Describe your plan goals and structure..."
              />
            </InputGroup>

            <InputGroup label="Published" name="published">
              <Checkbox
                id="published"
                name="published"
                checked={formData.published}
                onChange={handleInputChange}
                label="Make this plan available to users"
                helpText="Published plans can be selected by users for their workout tracking"
              />
            </InputGroup>

            <InfoCard title="Plan Structure">
              <p className="text-sm leading-relaxed">
                Based on your badminton plan, consider creating sessions for:
              </p>
              <ul className="text-sm mt-2 space-y-1 list-disc list-inside">
                <li>Explosive Power & Agility (2 sessions per week)</li>
                <li>Core Strength & Stability (1 session per week)</li>
                <li>Active Recovery / Flexibility (2-3 sessions per week)</li>
                <li>Rest Day (1 day per week)</li>
              </ul>
              <p className="text-xs mt-2 opacity-80">
                After creating this plan, you'll be able to add individual
                sessions and exercise sets.
              </p>
            </InfoCard>

            <div className="pt-4">
              <SubmitButton
                isSubmitting={isSubmitting}
                loadingText="Creating Plan..."
              >
                Create Plan
              </SubmitButton>
            </div>
          </form>
        </FormContainer>
      </main>
    </div>
  );
}
