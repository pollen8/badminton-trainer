import { exerciseQueries } from "~/db/queries";
import { useParams, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { LuChevronLeft } from "react-icons/lu";
import { FormContainer, InputGroup, Input, Select, Option, Textarea, FormError, SubmitButton } from "~/components/form";

export function meta() {
  return [
    { title: `Edit Exercise - Exercise Tracker` },
    { name: "description", content: "Edit exercise details" },
  ];
}

export default function EditExercise() {
  const params = useParams();
  const navigate = useNavigate();
  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionData, setActionData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load exercise data
  useEffect(() => {
    const loadExercise = async () => {
      const exerciseId = parseInt(params.id!);
      if (isNaN(exerciseId)) {
        setLoading(false);
        return;
      }

      try {
        const exerciseData = await exerciseQueries.getById(exerciseId);
        if (!exerciseData) {
          setExercise(null);
        } else {
          setExercise(exerciseData);
        }
      } catch (error) {
        console.error('Error loading exercise:', error);
        setExercise(null);
      } finally {
        setLoading(false);
      }
    };

    loadExercise();
  }, [params.id]);

  const handleFormSubmit = async (formData: FormData) => {
    const exerciseId = parseInt(params.id!);
    setIsSubmitting(true);
    setActionData(null);

    try {
      const name = formData.get("name") as string;
      const category = formData.get("category") as string;
      const instructions = formData.get("instructions") as string;
      const formTips = formData.get("form_tips") as string;
      const targetMuscles = formData.get("target_muscles") as string;

      // Validation
      const errors: Record<string, string> = {};
      
      if (!name?.trim()) {
        errors.name = "Exercise name is required";
      }
      
      if (!category?.trim()) {
        errors.category = "Category is required";
      }

      if (Object.keys(errors).length > 0) {
        setActionData({ errors });
        return;
      }

      // Verify exercise exists
      const existingExercise = await exerciseQueries.getById(exerciseId);
      if (!existingExercise) {
        setActionData({ errors: { form: "Exercise not found" } });
        return;
      }

      // Update the exercise
      await exerciseQueries.update(exerciseId, {
        name: name.trim(),
        category: category.trim(),
        instructions: instructions?.trim() || undefined,
        form_tips: formTips?.trim() || undefined,
        target_muscles: targetMuscles?.trim() || undefined,
      });

      // Navigate back to exercises list
      navigate("/exercises");
    } catch (error) {
      setActionData({ 
        errors: { 
          form: "Failed to update exercise. Please try again." 
        } 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!exercise) {
    return <div className="min-h-screen flex items-center justify-center">Exercise not found</div>;
  }

  const categories = [
    { value: "Agility", label: "Agility" },
    { value: "Power", label: "Power" },
    { value: "Core", label: "Core" },
    { value: "Upper Body", label: "Upper Body" },
    { value: "Grip", label: "Grip" },
    { value: "Lower Body", label: "Lower Body" },
    { value: "Balance", label: "Balance" },
    { value: "Cardio", label: "Cardio" },
    { value: "Mobility", label: "Mobility" },
    { value: "Sport-Specific", label: "Sport-Specific" },
    { value: "Stretching", label: "Stretching" },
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
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Exercise</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <form onSubmit={(e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            handleFormSubmit(formData);
          }} className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            <InputGroup label="Exercise Name" name="name" required error={actionData?.errors?.name}>
              <Input
                type="text"
                id="name"
                name="name"
                defaultValue={exercise.name}
                placeholder="e.g., Squat Jumps"
                error={actionData?.errors?.name}
              />
            </InputGroup>

            <InputGroup label="Category" name="category" required error={actionData?.errors?.category}>
              <Select id="category" name="category" defaultValue={exercise.category} error={actionData?.errors?.category}>
                <Option value="">Select a category</Option>
                {categories.map(cat => (
                  <Option key={cat.value} value={cat.value}>{cat.label}</Option>
                ))}
              </Select>
            </InputGroup>

            <InputGroup label="Target Muscles" name="target_muscles" helpText="Separate multiple muscles with commas">
              <Input
                type="text"
                id="target_muscles"
                name="target_muscles"
                defaultValue={exercise.target_muscles || ""}
                placeholder="e.g., Quadriceps, Glutes, Calves"
              />
            </InputGroup>

            <InputGroup label="Instructions" name="instructions">
              <Textarea
                id="instructions"
                name="instructions"
                rows={4}
                defaultValue={exercise.instructions || ""}
                placeholder="Describe how to perform this exercise..."
              />
            </InputGroup>

            <InputGroup label="Form Tips" name="form_tips">
              <Textarea
                id="form_tips"
                name="form_tips"
                rows={3}
                defaultValue={exercise.form_tips || ""}
                placeholder="Important tips for proper form and safety..."
              />
            </InputGroup>

            <div className="pt-4">
              <SubmitButton isSubmitting={isSubmitting} loadingText="Updating Exercise...">
                Update Exercise
              </SubmitButton>
            </div>
          </form>
        </FormContainer>
      </main>
    </div>
  );
}