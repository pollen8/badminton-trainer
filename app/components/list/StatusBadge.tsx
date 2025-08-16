interface StatusBadgeProps {
  variant: 'success' | 'warning' | 'info' | 'error' | 'neutral' | 'purple' | 'orange';
  children: React.ReactNode;
  className?: string;
}

export function StatusBadge({ variant, children, className = "" }: StatusBadgeProps) {
  const variantClasses = {
    success: 'bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 border border-green-400/30',
    warning: 'bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 text-yellow-200 border border-yellow-400/30',
    info: 'bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 border border-indigo-400/30',
    error: 'bg-gradient-to-r from-red-500/20 to-red-600/20 text-red-200 border border-red-400/30',
    neutral: 'bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-300 border border-gray-400/30',
    purple: 'bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-200 border border-purple-400/30',
    orange: 'bg-gradient-to-r from-orange-500/20 to-orange-600/20 text-orange-200 border border-orange-400/30'
  };

  return (
    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
}