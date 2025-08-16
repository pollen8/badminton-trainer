interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  confirmVariant?: 'danger' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  className?: string;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Confirm",
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
  isLoading = false,
  className = ""
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const confirmClasses = {
    danger: "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-500 hover:to-red-600",
    primary: "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white hover:from-indigo-500 hover:to-indigo-600"
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className={`glass-card rounded-lg p-6 max-w-sm w-full mx-4 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-100 mb-2">
          {title}
        </h3>
        <p className="text-gray-300 mb-4">
          {message}
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 px-4 py-2 border border-white/30 rounded-lg hover:bg-white/10 transition-colors text-gray-300 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 px-4 py-2 rounded-lg disabled:opacity-50 transition-all shadow-lg ${confirmClasses[confirmVariant]}`}
          >
            {isLoading ? "Loading..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}