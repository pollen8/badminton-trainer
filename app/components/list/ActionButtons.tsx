interface ActionButtonsProps {
  editUrl?: string;
  onDelete?: () => void;
  additionalActions?: React.ReactNode;
  className?: string;
}

export function ActionButtons({ editUrl, onDelete, additionalActions, className = "" }: ActionButtonsProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {additionalActions}
      {editUrl && (
        <a
          href={editUrl}
          className="p-2 hover:bg-indigo-500/20 rounded-lg transition-colors text-indigo-400 hover:text-indigo-300"
          aria-label="Edit"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </a>
      )}
      {onDelete && (
        <button
          onClick={onDelete}
          className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
          aria-label="Delete"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      )}
    </div>
  );
}