interface FormErrorProps {
  error?: string;
  className?: string;
}

export function FormError({ error, className = "" }: FormErrorProps) {
  if (!error) return null;
  
  return (
    <div className={`bg-red-500/20 border border-red-400/30 rounded-lg p-4 ${className}`}>
      <p className="text-red-200 text-sm">{error}</p>
    </div>
  );
}