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
      <h3 className="font-semibold text-gray-200">{session.name}</h3>

      <Link
        to={`/workout-sessions/${session.id}/workout`}
        className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded text-xs font-medium transition-colors flex items-center space-x-1"
      >
        <LuPlay className="w-3 h-3" />
        <span>Start</span>
      </Link>
    </Card>
  );
};
