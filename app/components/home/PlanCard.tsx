import { Form, useFetcher } from "react-router";
import { LuUsers, LuClock } from "react-icons/lu";
import type { Plan } from "~/db/types";

interface PlanCardProps {
  plan: Plan;
}

export function PlanCard({ plan }: PlanCardProps) {
  const fetcher = useFetcher();

  return (
    <div className="glass-card-light border border-white/20 rounded-xl p-6 hover:border-indigo-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/10">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-lg border border-indigo-400/30 flex items-center justify-center">
          <LuUsers className="w-5 h-5 text-indigo-300" />
        </div>
        <div>
          <h4 className="text-lg font-semibold text-gray-100">{plan.name}</h4>
        </div>
      </div>
      
      {plan.description && (
        <p className="text-gray-400 text-sm mb-6 line-clamp-3">
          {plan.description}
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <LuClock className="w-4 h-4" />
          <span>Professional Plan</span>
        </div>
        <fetcher.Form method="post">
          <input type="hidden" name="intent" value="select_plan" />
          <input type="hidden" name="planId" value={plan.id} />
          <button
            type="submit"
            disabled={fetcher.state === "submitting"}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/25"
          >
            {fetcher.state === "submitting" ? "Selecting..." : "Select Plan"}
          </button>
        </fetcher.Form>
      </div>
    </div>
  );
}