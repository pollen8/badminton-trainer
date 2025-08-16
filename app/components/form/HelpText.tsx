interface HelpTextProps {
  children: React.ReactNode;
  className?: string;
}

export function HelpText({ children, className = "" }: HelpTextProps) {
  return (
    <p className={`mt-1 text-sm text-gray-400 ${className}`}>
      {children}
    </p>
  );
}