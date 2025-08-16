import { Label } from "./Label";
import { ErrorMessage } from "./ErrorMessage";
import { HelpText } from "./HelpText";

interface InputGroupProps {
  children: React.ReactNode;
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  className?: string;
}

export function InputGroup({ 
  children, 
  label, 
  name, 
  required = false, 
  error, 
  helpText, 
  className = "" 
}: InputGroupProps) {
  return (
    <div className={className}>
      <Label htmlFor={name} required={required}>
        {label}
      </Label>
      {children}
      <ErrorMessage error={error} fieldName={name} />
      {helpText && <HelpText>{helpText}</HelpText>}
    </div>
  );
}