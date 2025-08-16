interface OptionProps extends React.OptionHTMLAttributes<HTMLOptionElement> {
  children: React.ReactNode;
}

export function Option({ children, className = "", ...props }: OptionProps) {
  return (
    <option className={`bg-gray-800 ${className}`} {...props}>
      {children}
    </option>
  );
}