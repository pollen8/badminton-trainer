import { LuClock, LuPlay } from "react-icons/lu";
import { Link } from "react-router";
import type { WorkoutSession } from "~/db/types";
import { Card } from "../list";

export const UpcomingSession = ({
  session,
  index,
}: {
  session: WorkoutSession;
  index: number;
}) => {
  return (
    <Card
      key={session.id}
      //   className="glass-card p-4 hover:bg-white/5 transition-colors"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-200">{session.name}</h3>
        <span className="text-xs text-gray-500">Session {index + 1}</span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-sm text-gray-400">
          <LuClock className="w-4 h-4" />
          <span>Ready to start</span>
        </div>

        <Link
          to={`/workout-sessions/${session.id}/workout`}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors flex items-center space-x-1"
        >
          <LuPlay className="w-3 h-3" />
          <span>Start</span>
        </Link>
      </div>
    </Card>
  );
};
