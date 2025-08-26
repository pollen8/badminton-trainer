import { Link } from "react-router";
import { LuClock, LuTarget, LuPlay, LuFlame, LuZap } from "react-icons/lu";

interface OverdueSession {
  id: number;
  session_id: number;
  session_name: string;
  plan_name: string;
  scheduled_date: string;
  days_overdue: number;
}

interface OverdueSessionCardProps {
  sessions: OverdueSession[];
}

export function OverdueSessionCard({ sessions }: OverdueSessionCardProps) {
  if (!sessions.length) return null;

  const primarySession = sessions[0];
  const remainingCount = sessions.length - 1;
  const totalDaysOverdue = Math.floor(primarySession.days_overdue);

  const getMotivationalMessage = (daysOverdue: number) => {
    if (daysOverdue === 1) return "Yesterday's energy is waiting for you!";
    if (daysOverdue <= 3) return "Your comeback story starts now!";
    if (daysOverdue <= 7) return "Every champion has faced setbacks. Time to rise!";
    return "The best time to restart was yesterday. The second best is now!";
  };

  const getUrgencyColor = (daysOverdue: number) => {
    if (daysOverdue <= 1) return "from-orange-500/20 to-yellow-500/20";
    if (daysOverdue <= 3) return "from-red-500/20 to-orange-500/20";
    return "from-red-600/20 to-pink-600/20";
  };

  const getBorderColor = (daysOverdue: number) => {
    if (daysOverdue <= 1) return "border-orange-400/50";
    if (daysOverdue <= 3) return "border-red-400/50";
    return "border-red-500/60";
  };

  return (
    <div className="relative overflow-hidden">
      {/* Animated background gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${getUrgencyColor(totalDaysOverdue)} animate-pulse`}></div>
      
      {/* Main card */}
      <div className={`relative glass-card border ${getBorderColor(totalDaysOverdue)} rounded-2xl p-6 shadow-2xl hover:shadow-red-500/25 transition-all duration-500`}>
        
        {/* Header with attention-grabbing icon */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg animate-bounce">
                <LuZap className="w-6 h-6 text-white" />
              </div>
              {/* Pulsing warning ring */}
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl animate-ping opacity-30"></div>
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-orange-200 via-red-200 to-pink-200 bg-clip-text text-transparent">
                Missed Workout{sessions.length > 1 ? 's' : ''}
              </h2>
              <p className="text-sm text-orange-300 font-medium">
                {totalDaysOverdue} day{totalDaysOverdue !== 1 ? 's' : ''} behind schedule
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {remainingCount > 0 && (
              <div className="bg-red-500/20 border border-red-400/30 rounded-full px-3 py-1">
                <span className="text-xs text-red-200 font-bold">+{remainingCount}</span>
              </div>
            )}
          </div>
        </div>

        {/* Session details */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2 text-gray-300">
            <LuTarget className="w-4 h-4 text-orange-400" />
            <span className="text-sm">Session:</span>
            <span className="font-semibold text-orange-200">{primarySession.session_name}</span>
          </div>
          
          <div className="flex items-center gap-2 text-gray-300">
            <LuFlame className="w-4 h-4 text-red-400" />
            <span className="text-sm">Plan:</span>
            <span className="font-semibold text-red-200">{primarySession.plan_name}</span>
          </div>

          <div className="flex items-center gap-2 text-gray-300">
            <LuClock className="w-4 h-4 text-yellow-400" />
            <span className="text-sm">Was due:</span>
            <span className="font-semibold text-yellow-200">
              {new Date(primarySession.scheduled_date).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                weekday: 'short'
              })}
            </span>
          </div>
        </div>

        {/* Motivational text */}
        <div className="mb-6">
          <p className="text-center text-gray-300 text-sm leading-relaxed">
            {getMotivationalMessage(totalDaysOverdue)}
            <br />
            <span className="text-orange-300 font-medium">Let's get back on track!</span>
          </p>
        </div>

        {/* Action button with extra emphasis */}
        <Link
          to={`/sessions/${primarySession.session_id}/workout`}
          className="group relative w-full flex items-center justify-center gap-3 bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 hover:from-orange-500 hover:via-red-500 hover:to-pink-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/40 hover:scale-[1.02]"
        >
          {/* Button glow effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 rounded-xl blur opacity-40 group-hover:opacity-60 transition-opacity"></div>
          
          <div className="relative flex items-center gap-3">
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
              <LuPlay className="w-4 h-4 fill-current" />
            </div>
            <span className="text-lg">Catch Up Now</span>
            <div className="text-xl group-hover:translate-x-1 transition-transform">→</div>
          </div>
        </Link>

        {/* Show remaining sessions if any */}
        {remainingCount > 0 && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-400/20 rounded-lg">
            <p className="text-xs text-center text-red-200">
              <span className="font-semibold">{remainingCount} more session{remainingCount !== 1 ? 's' : ''}</span> waiting to be completed
            </p>
          </div>
        )}

        {/* Subtle decorative elements with warning theme */}
        <div className="absolute top-4 right-4 w-16 h-16 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-4 left-4 w-12 h-12 bg-gradient-to-br from-red-500/10 to-pink-500/10 rounded-full blur-lg"></div>
      </div>
    </div>
  );
}