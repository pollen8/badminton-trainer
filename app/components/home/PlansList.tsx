import { PlanCard } from "./PlanCard";
import type { Plan } from "~/db/types";

interface PlansListProps {
  plans: Plan[];
}

export function PlansList({ plans }: PlansListProps) {
  return (
    <div>
      <h3 className="text-xl font-semibold text-gray-200 mb-6 text-center">
        Available Plans
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </div>
    </div>
  );
}