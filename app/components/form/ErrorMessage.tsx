interface ErrorMessageProps {
  error?: string;
  fieldName: string;
  className?: string;
}

export function ErrorMessage({ error, fieldName, className = "" }: ErrorMessageProps) {
  if (!error) return null;
  
  return (
    <p id={`${fieldName}-error`} className={`mt-1 text-sm text-red-300 ${className}`}>
      {error}
    </p>
  );
}