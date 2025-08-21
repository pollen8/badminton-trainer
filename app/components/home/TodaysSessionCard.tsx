import { Link } from "react-router";
import { LuZap, LuClock, LuTarget, LuPlay } from "react-icons/lu";

interface TodaysSessionCardProps {
  session: {
    id: number;
    session_id: number;
    session_name: string;
    plan_name: string;
    scheduled_date: string;
  };
}

export function TodaysSessionCard({ session }: TodaysSessionCardProps) {
  return (
    <div className="relative overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 via-purple-600/20 to-pink-600/20 animate-pulse"></div>
      
      {/* Main card */}
      <div className="relative glass-card border border-indigo-400/50 rounded-2xl p-6 shadow-2xl hover:shadow-indigo-500/25 transition-all duration-500">
        
        {/* Header with pulsing icon */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center animate-pulse shadow-lg">
                <LuZap className="w-6 h-6 text-white" />
              </div>
              {/* Pulsing ring */}
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl animate-ping opacity-20"></div>
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 bg-clip-text text-transparent">
                Today's Workout
              </h2>
              <p className="text-sm text-indigo-300 font-medium">Ready to crush it? 💪</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl">🔥</div>
          </div>
        </div>

        {/* Session details */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2 text-gray-300">
            <LuTarget className="w-4 h-4 text-indigo-400" />
            <span className="text-sm">Session:</span>
            <span className="font-semibold text-indigo-200">{session.session_name}</span>
          </div>
          
          <div className="flex items-center gap-2 text-gray-300">
            <LuClock className="w-4 h-4 text-purple-400" />
            <span className="text-sm">Plan:</span>
            <span className="font-semibold text-purple-200">{session.plan_name}</span>
          </div>
        </div>

        {/* Motivational text */}
        <div className="mb-6">
          <p className="text-center text-gray-300 text-sm leading-relaxed">
            Your body is capable of incredible things. 
            <br />
            <span className="text-indigo-300 font-medium">Let's make today count!</span>
          </p>
        </div>

        {/* Action button */}
        <Link
          to={`/sessions/${session.session_id}/workout`}
          className="group relative w-full flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/30"
        >
          {/* Button glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
          
          <div className="relative flex items-center gap-3">
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
              <LuPlay className="w-4 h-4 fill-current" />
            </div>
            <span className="text-lg">Start Workout</span>
            <div className="text-xl group-hover:translate-x-1 transition-transform">→</div>
          </div>
        </Link>

        {/* Subtle decorative elements */}
        <div className="absolute top-4 right-4 w-16 h-16 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-4 left-4 w-12 h-12 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-lg"></div>
      </div>
    </div>
  );
}