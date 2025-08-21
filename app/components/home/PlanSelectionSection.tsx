import { PlanSelectionCTA } from "./PlanSelectionCTA";
import { ErrorMessage } from "./ErrorMessage";
import { PlansList } from "./PlansList";
import { NoPlansAvailable } from "./NoPlansAvailable";
import type { Plan } from "~/db/types";

interface PlanSelectionSectionProps {
  publishedPlans: Plan[];
  actionError?: string;
}

export function PlanSelectionSection({ publishedPlans, actionError }: PlanSelectionSectionProps) {
  return (
    <div className="space-y-8">
      <PlanSelectionCTA />
      
      {actionError && <ErrorMessage error={actionError} />}

      {publishedPlans.length > 0 ? (
        <PlansList plans={publishedPlans} />
      ) : (
        <NoPlansAvailable />
      )}
    </div>
  );
}