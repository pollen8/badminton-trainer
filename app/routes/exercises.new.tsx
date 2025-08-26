import { exerciseQueries } from "~/db/queries";
import { useState } from "react";
import { useNavigate } from "react-router";
import { LuChevronLeft } from "react-icons/lu";
import { FormContainer, InputGroup, Input, Select, Option, Textarea, FormError, SubmitButton } from "~/components/form";

export function meta() {
  return [
    { title: "New Exercise - Exercise Tracker" },
    { name: "description", content: "Create a new exercise for your workout library" },
  ];
}

export default function NewExercise() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    instructions: "",
    form_tips: "",
    target_muscles: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
    if (!formData.name?.trim()) {
      newErrors.name = "Exercise name is required";
    }
    if (!formData.category?.trim()) {
      newErrors.category = "Category is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      exerciseQueries.create({
        name: formData.name.trim(),
        category: formData.category.trim(),
        instructions: formData.instructions?.trim() || undefined,
        form_tips: formData.form_tips?.trim() || undefined,
        target_muscles: formData.target_muscles?.trim() || undefined,
      });

      navigate("/exercises");
    } catch (error) {
      console.error("Failed to create exercise:", error);
      setErrors({
        form: "Failed to create exercise. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = [
    { value: "explosive_power", label: "Explosive Power" },
    { value: "core_strength", label: "Core Strength" },
    { value: "recovery", label: "Recovery" },
    { value: "cardio", label: "Cardio" },
    { value: "strength", label: "Strength" },
    { value: "flexibility", label: "Flexibility" },
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a 
            href="/exercises" 
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to exercises"
          >
            <LuChevronLeft className="w-5 h-5" />
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">New Exercise</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <form onSubmit={handleSubmit} className="space-y-6">
            <FormError error={errors?.form} />

            <InputGroup label="Exercise Name" name="name" required error={errors?.name}>
              <Input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Squat Jumps"
                error={errors?.name}
              />
            </InputGroup>

            <InputGroup label="Category" name="category" required error={errors?.category}>
              <Select id="category" name="category" value={formData.category} onChange={handleInputChange} error={errors?.category}>
                <Option value="">Select a category</Option>
                {categories.map(cat => (
                  <Option key={cat.value} value={cat.value}>{cat.label}</Option>
                ))}
              </Select>
            </InputGroup>

            {/* Target Muscles */}
            <div>
              <label htmlFor="target_muscles" className="block text-sm font-medium text-gray-200 mb-2">
                Target Muscles
              </label>
              <input
                type="text"
                id="target_muscles"
                name="target_muscles"
                value={formData.target_muscles}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
                placeholder="e.g., Quadriceps, Glutes, Calves"
              />
              <p className="mt-1 text-sm text-gray-400">Separate multiple muscles with commas</p>
            </div>

            {/* Instructions */}
            <div>
              <label htmlFor="instructions" className="block text-sm font-medium text-gray-200 mb-2">
                Instructions
              </label>
              <textarea
                id="instructions"
                name="instructions"
                value={formData.instructions}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-base text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all resize-y"
                placeholder="Describe how to perform this exercise..."
              />
            </div>

            <InputGroup label="Form Tips" name="form_tips">
              <Textarea
                id="form_tips"
                name="form_tips"
                value={formData.form_tips}
                onChange={handleInputChange}
                rows={3}
                placeholder="Important tips for proper form and safety..."
              />
            </InputGroup>

            <div className="pt-4">
              <SubmitButton isSubmitting={isSubmitting} loadingText="Creating Exercise...">
                Create Exercise
              </SubmitButton>
            </div>
          </form>
        </FormContainer>
      </main>
    </div>
  );
}