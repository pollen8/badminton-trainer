import { LuPencil, LuTrash2 } from "react-icons/lu";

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
          <LuPencil className="w-5 h-5" />
        </a>
      )}
      {onDelete && (
        <button
          onClick={onDelete}
          className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
          aria-label="Delete"
        >
          <LuTrash2 className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}