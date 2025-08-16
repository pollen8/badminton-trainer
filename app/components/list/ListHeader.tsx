interface ListHeaderProps {
  title: string;
  count: number;
  itemName: string;
  createUrl: string;
  createLabel: string;
  additionalActions?: React.ReactNode;
  className?: string;
}

export function ListHeader({ 
  title, 
  count, 
  itemName, 
  createUrl, 
  createLabel, 
  additionalActions,
  className = ""
}: ListHeaderProps) {
  return (
    <header className={`glass-card-light border-b border-white/20 ${className}`}>
      <div className="px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
              {title}
            </h1>
            <p className="text-sm text-gray-300 mt-1">
              {count} {itemName}{count !== 1 ? 's' : ''} available
            </p>
          </div>
          <div className="flex gap-2">
            {additionalActions}
            <a
              href={createUrl}
              className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm hover:from-indigo-500 hover:to-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-transparent transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span className="hidden sm:inline">{createLabel}</span>
              <span className="sm:hidden">New</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}