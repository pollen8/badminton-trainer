import { Link } from "react-router";
import { LuTrophy, LuShare2, LuHome, LuTarget, LuCalendarDays } from "react-icons/lu";
import { useState } from "react";

interface PlanCompleteCardProps {
  planName: string;
  totalSessions: number;
  completionDate: string;
  daysToComplete: number;
}

export function PlanCompleteCard({ 
  planName, 
  totalSessions, 
  completionDate,
  daysToComplete 
}: PlanCompleteCardProps) {
  const [copySuccess, setCopySuccess] = useState(false);

  const shareText = `🎉 I just completed the "${planName}" workout plan! ${totalSessions} sessions done in ${daysToComplete} days. Time to level up! 💪 #FitnessGoals #WorkoutComplete`;
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleShare = async (platform: 'twitter' | 'facebook' | 'linkedin' | 'copy') => {
    const encodedText = encodeURIComponent(shareText);
    const encodedUrl = encodeURIComponent(shareUrl);

    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodedText}`, '_blank');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`, '_blank');
        break;
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}&summary=${encodedText}`, '_blank');
        break;
      case 'copy':
        try {
          await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
          setCopySuccess(true);
          setTimeout(() => setCopySuccess(false), 2000);
        } catch (err) {
          console.error('Failed to copy text: ', err);
        }
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-4">
      <div className="relative overflow-hidden max-w-2xl w-full">
        {/* Celebratory background effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/20 via-orange-500/20 to-red-500/20 animate-pulse"></div>
        <div className="absolute top-4 left-4 w-32 h-32 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-full blur-2xl animate-bounce"></div>
        <div className="absolute bottom-4 right-4 w-24 h-24 bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-full blur-xl animate-pulse"></div>
        
        {/* Main celebration card */}
        <div className="relative glass-card border border-yellow-400/50 rounded-3xl p-8 shadow-2xl">
          
          {/* Trophy header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mb-6 animate-bounce shadow-lg">
              <LuTrophy className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-200 via-orange-200 to-red-200 bg-clip-text text-transparent mb-2">
              Plan Complete!
            </h1>
            <p className="text-xl text-yellow-300 font-semibold">
              Congratulations on finishing
            </p>
            <p className="text-2xl text-orange-200 font-bold mt-1">
              "{planName}"
            </p>
          </div>

          {/* Achievement stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-400/30 rounded-xl p-4">
              <LuTarget className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-300">{totalSessions}</div>
              <div className="text-sm text-green-400">Sessions Completed</div>
            </div>
            
            <div className="text-center bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-400/30 rounded-xl p-4">
              <LuCalendarDays className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-300">{daysToComplete}</div>
              <div className="text-sm text-blue-400">Days to Complete</div>
            </div>
            
            <div className="text-center bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-400/30 rounded-xl p-4">
              <div className="text-3xl mb-2">🔥</div>
              <div className="text-lg font-bold text-purple-300">Streak</div>
              <div className="text-sm text-purple-400">Master</div>
            </div>
          </div>

          {/* Motivational message */}
          <div className="text-center mb-8 p-6 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-400/20 rounded-xl">
            <p className="text-lg text-gray-300 leading-relaxed mb-4">
              You've shown incredible dedication and consistency. Every rep, every session, every drop of sweat has brought you to this moment.
            </p>
            <p className="text-xl font-semibold bg-gradient-to-r from-yellow-200 to-orange-200 bg-clip-text text-transparent">
              You're stronger than you were when you started!
            </p>
          </div>

          {/* Social sharing section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-200 mb-4 text-center">Share Your Achievement</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button
                onClick={() => handleShare('twitter')}
                className="flex items-center justify-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/30 text-blue-200 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-105"
              >
                <span className="text-lg">🐦</span>
                <span className="text-sm font-medium">Twitter</span>
              </button>
              
              <button
                onClick={() => handleShare('facebook')}
                className="flex items-center justify-center gap-2 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-200 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-105"
              >
                <span className="text-lg">📘</span>
                <span className="text-sm font-medium">Facebook</span>
              </button>
              
              <button
                onClick={() => handleShare('linkedin')}
                className="flex items-center justify-center gap-2 bg-blue-700/20 hover:bg-blue-700/30 border border-blue-600/30 text-blue-200 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-105"
              >
                <span className="text-lg">💼</span>
                <span className="text-sm font-medium">LinkedIn</span>
              </button>
              
              <button
                onClick={() => handleShare('copy')}
                className="flex items-center justify-center gap-2 bg-gray-600/20 hover:bg-gray-600/30 border border-gray-500/30 text-gray-200 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-105"
              >
                <LuShare2 className="w-4 h-4" />
                <span className="text-sm font-medium">{copySuccess ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/"
              className="flex-1 group relative flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/30 hover:scale-[1.02]"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
              <div className="relative flex items-center gap-3">
                <LuHome className="w-5 h-5" />
                <span className="text-lg">Continue Journey</span>
                <div className="text-xl group-hover:translate-x-1 transition-transform">→</div>
              </div>
            </Link>
          </div>

          {/* Completion date footer */}
          <div className="text-center mt-6 pt-6 border-t border-gray-600/30">
            <p className="text-sm text-gray-400">
              Plan completed on {new Date(completionDate).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}