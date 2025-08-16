interface FormContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function FormContainer({ children, className = "" }: FormContainerProps) {
  return (
    <div className="max-w-lg mx-auto">
      <div className={`glass-card-light rounded-lg shadow-xl p-6 ${className}`}>
        {children}
      </div>
    </div>
  );
}