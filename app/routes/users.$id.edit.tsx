import { userQueries } from "~/db/queries";
import { useParams, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { LuChevronLeft } from "react-icons/lu";
import { FormContainer, InputGroup, Input, Select, Option, FormError, SubmitButton } from "~/components/form";

export function meta() {
  return [
    { title: `Edit User - Exercise Tracker` },
    { name: "description", content: "Edit user details and health information" },
  ];
}

export default function EditUser() {
  const params = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionData, setActionData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    weight_kg: '',
    height_cm: '',
    exercise_frequency_per_week: '',
    badminton_level: ''
  });

  // Load user data
  useEffect(() => {
    const loadData = async () => {
      const userId = parseInt(params.id!);
      if (isNaN(userId)) {
        setLoading(false);
        return;
      }

      try {
        const userData = await userQueries.getById(userId);
        if (!userData) {
          setUser(null);
        } else {
          setUser(userData);
          setFormData({
            name: userData.name || '',
            email: userData.email || '',
            age: userData.age?.toString() || '',
            weight_kg: userData.weight_kg?.toString() || '',
            height_cm: userData.height_cm?.toString() || '',
            exercise_frequency_per_week: userData.exercise_frequency_per_week?.toString() || '',
            badminton_level: userData.badminton_level || ''
          });
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [params.id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (actionData?.errors?.[name]) {
      setActionData(prev => ({
        ...prev,
        errors: { ...prev?.errors, [name]: '' }
      }));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = parseInt(params.id!);
    setIsSubmitting(true);
    setActionData(null);

    try {
      const { name, email, age, weight_kg, height_cm, exercise_frequency_per_week, badminton_level } = formData;

      // Validation
      const errors: Record<string, string> = {};
      
      if (!name?.trim()) {
        errors.name = "Name is required";
      }
      
      if (!email?.trim()) {
        errors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        errors.email = "Please enter a valid email address";
      }

      if (age && (isNaN(parseInt(age)) || parseInt(age) < 1 || parseInt(age) > 120)) {
        errors.age = "Age must be a number between 1 and 120";
      }

      if (weight_kg && (isNaN(parseFloat(weight_kg)) || parseFloat(weight_kg) <= 0)) {
        errors.weight_kg = "Weight must be a positive number";
      }

      if (height_cm && (isNaN(parseFloat(height_cm)) || parseFloat(height_cm) <= 0)) {
        errors.height_cm = "Height must be a positive number";
      }

      if (exercise_frequency_per_week && (isNaN(parseInt(exercise_frequency_per_week)) || parseInt(exercise_frequency_per_week) < 0 || parseInt(exercise_frequency_per_week) > 14)) {
        errors.exercise_frequency_per_week = "Exercise frequency must be between 0 and 14 times per week";
      }

      if (Object.keys(errors).length > 0) {
        setActionData({ errors });
        return;
      }

      // Verify user exists
      const existingUser = await userQueries.getById(userId);
      if (!existingUser) {
        setActionData({ errors: { form: "User not found" } });
        return;
      }

      // Update the user
      await userQueries.update(userId, {
        name: name.trim(),
        email: email.trim(),
        age: age ? parseInt(age) : undefined,
        weight_kg: weight_kg ? parseFloat(weight_kg) : undefined,
        height_cm: height_cm ? parseFloat(height_cm) : undefined,
        exercise_frequency_per_week: exercise_frequency_per_week ? parseInt(exercise_frequency_per_week) : undefined,
        badminton_level: badminton_level || undefined,
      });

      // Navigate back to users list
      navigate("/users");
    } catch (error) {
      setActionData({ 
        errors: { 
          form: "Failed to update user. Please try again." 
        } 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">User not found</div>;
  }

  const badmintonLevels = [
    { value: "", label: "Not specified" },
    { value: "beginner", label: "Beginner" },
    { value: "intermediate", label: "Intermediate" },
    { value: "advanced", label: "Advanced" },
    { value: "professional", label: "Professional" },
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <a 
            href="/users" 
            className="mr-3 p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
            aria-label="Back to users"
          >
            <LuChevronLeft className="w-5 h-5" />
          </a>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit User</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <form onSubmit={handleFormSubmit} className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            <InputGroup label="Name" name="name" required error={actionData?.errors?.name}>
              <Input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., John Smith"
                error={actionData?.errors?.name}
              />
            </InputGroup>

            <InputGroup label="Email" name="email" required error={actionData?.errors?.email}>
              <Input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="e.g., john@example.com"
                error={actionData?.errors?.email}
              />
            </InputGroup>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Age" name="age" error={actionData?.errors?.age}>
                <Input
                  type="number"
                  id="age"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  placeholder="e.g., 25"
                  min="1"
                  max="120"
                  error={actionData?.errors?.age}
                />
              </InputGroup>

              <InputGroup label="Exercise Frequency per Week" name="exercise_frequency_per_week" error={actionData?.errors?.exercise_frequency_per_week}>
                <Input
                  type="number"
                  id="exercise_frequency_per_week"
                  name="exercise_frequency_per_week"
                  value={formData.exercise_frequency_per_week}
                  onChange={handleInputChange}
                  placeholder="e.g., 3"
                  min="0"
                  max="14"
                  error={actionData?.errors?.exercise_frequency_per_week}
                />
              </InputGroup>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputGroup label="Weight (kg)" name="weight_kg" error={actionData?.errors?.weight_kg}>
                <Input
                  type="number"
                  id="weight_kg"
                  name="weight_kg"
                  value={formData.weight_kg}
                  onChange={handleInputChange}
                  placeholder="e.g., 70.5"
                  step="0.1"
                  min="0"
                  error={actionData?.errors?.weight_kg}
                />
              </InputGroup>

              <InputGroup label="Height (cm)" name="height_cm" error={actionData?.errors?.height_cm}>
                <Input
                  type="number"
                  id="height_cm"
                  name="height_cm"
                  value={formData.height_cm}
                  onChange={handleInputChange}
                  placeholder="e.g., 175"
                  min="0"
                  error={actionData?.errors?.height_cm}
                />
              </InputGroup>
            </div>

            <InputGroup label="Badminton Level" name="badminton_level">
              <Select 
                id="badminton_level" 
                name="badminton_level" 
                value={formData.badminton_level}
                onChange={handleInputChange}
              >
                {badmintonLevels.map(level => (
                  <Option key={level.value} value={level.value}>{level.label}</Option>
                ))}
              </Select>
            </InputGroup>

            <div className="pt-4">
              <SubmitButton isSubmitting={isSubmitting} loadingText="Updating User...">
                Update User
              </SubmitButton>
            </div>
          </form>
        </FormContainer>
      </main>
    </div>
  );
}