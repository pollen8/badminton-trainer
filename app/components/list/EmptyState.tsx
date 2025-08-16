interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({ icon, title, message, action, className = "" }: EmptyStateProps) {
  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="text-gray-400 mb-2">
        {icon}
      </div>
      <h3 className="text-lg font-medium text-gray-100 mb-1">
        {title}
      </h3>
      <p className="text-gray-300">
        {message}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-3 text-indigo-400 hover:text-indigo-300 font-medium"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}