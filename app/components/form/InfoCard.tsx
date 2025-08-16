interface InfoCardProps {
  title: string;
  children: React.ReactNode;
  variant?: 'info' | 'success' | 'warning';
  className?: string;
}

export function InfoCard({ title, children, variant = 'info', className = "" }: InfoCardProps) {
  const variantClasses = {
    info: "bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 border border-indigo-400/30",
    success: "bg-gradient-to-r from-green-500/20 to-green-600/20 border border-green-400/30", 
    warning: "bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-400/30"
  };

  const textClasses = {
    info: "text-indigo-200",
    success: "text-green-200",
    warning: "text-yellow-200"
  };

  return (
    <div className={`${variantClasses[variant]} rounded-lg p-4 ${className}`}>
      <h3 className="font-medium bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent mb-1">
        {title}
      </h3>
      <div className={textClasses[variant]}>
        {children}
      </div>
    </div>
  );
}