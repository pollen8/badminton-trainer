import { planQueries } from "~/db/queries";
import { useParams, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { LuChevronLeft } from "react-icons/lu";
import { FormContainer, InputGroup, Input, Textarea, FormError, SubmitButton, InfoCard, ButtonGroup, Checkbox } from "~/components/form";

export function meta() {
  return [
    { title: `Edit Plan - Exercise Tracker` },
    { name: "description", content: "Edit plan plan details" },
  ];
}

export default function EditPlan() {
  const params = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionData, setActionData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ 
    name: '', 
    description: '', 
    published: false 
  });

  // Load plan data
  useEffect(() => {
    const loadData = async () => {
      const planId = parseInt(params.id!);
      if (isNaN(planId)) {
        setLoading(false);
        return;
      }

      try {
        const planData = await planQueries.getById(planId);
        if (!planData) {
          setPlan(null);
        } else {
          setPlan(planData);
          setFormData({ 
            name: planData.name, 
            description: planData.description || '', 
            published: planData.published || false 
          });
        }
      } catch (error) {
        console.error('Error loading plan data:', error);
        setPlan(null);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [params.id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
    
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
    const planId = parseInt(params.id!);
    setIsSubmitting(true);
    setActionData(null);

    try {
      const { name, description, published } = formData;

      // Validation
      const errors: Record<string, string> = {};
      
      if (!name?.trim()) {
        errors.name = "Plan name is required";
      }

      if (Object.keys(errors).length > 0) {
        setActionData({ errors });
        return;
      }

      // Verify plan exists
      const existingPlan = await planQueries.getById(planId);
      if (!existingPlan) {
        setActionData({ errors: { form: "Plan not found" } });
        return;
      }

      // Update the plan
      await planQueries.update(planId, {
        name: name.trim(),
        description: description?.trim() || undefined,
        published,
      });

      // Navigate back to plans list
      navigate("/plans");
    } catch (error) {
      setActionData({ 
        errors: { 
          form: "Failed to update plan. Please try again." 
        } 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!plan) {
    return <div className="min-h-screen flex items-center justify-center">Plan not found</div>;
  }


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
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Edit Plan</h1>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6">
        <FormContainer>
          <form onSubmit={handleFormSubmit} className="space-y-6">
            <FormError error={actionData?.errors?.form} />

            <InputGroup label="Plan Name" name="name" required error={actionData?.errors?.name}>
              <Input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Badminton Training Week 1"
                error={actionData?.errors?.name}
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
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your plan goals and structure..."
              />
            </InputGroup>

            <InputGroup label="Published" name="published">
              <Checkbox
                id="published"
                name="published"
                label="Make this plan available to users"
                helpText="Published plans can be selected by users for their workout tracking"
                checked={formData.published}
                onChange={handleInputChange}
              />
            </InputGroup>

            <InfoCard title="Plan Information">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Created:</span>
                  <span>{new Date(plan.created_at).toLocaleDateString()}</span>
                </div>
                {plan.updated_at !== plan.created_at && (
                  <div className="flex justify-between">
                    <span>Last Updated:</span>
                    <span>{new Date(plan.updated_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </InfoCard>

            <div className="pt-4">
              <SubmitButton isSubmitting={isSubmitting} loadingText="Updating Plan...">
                Update Plan
              </SubmitButton>
            </div>

            <InfoCard title="Manage Sessions">
              <ButtonGroup>
                <a
                  href={`/sessions?plan_id=${plan.id}`}
                  className="flex-1 text-center bg-gradient-to-r from-indigo-600 to-indigo-700 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-indigo-500 hover:to-indigo-600 transition-all shadow-lg"
                >
                  View Sessions
                </a>
                <a
                  href={`/sessions/new?plan_id=${plan.id}`}
                  className="flex-1 text-center bg-gradient-to-r from-green-600 to-green-700 text-white py-2 px-3 rounded-lg text-sm font-medium hover:from-green-500 hover:to-green-600 transition-all shadow-lg"
                >
                  Add Session
                </a>
              </ButtonGroup>
            </InfoCard>
          </form>
        </FormContainer>
      </main>
    </div>
  );
}