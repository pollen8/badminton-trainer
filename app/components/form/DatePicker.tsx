import { forwardRef } from "react";
import { Input } from "./Input";

interface DatePickerProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  error?: string;
  className?: string;
}

export const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  ({ error, className = "", ...props }, ref) => {
    return (
      <Input
        ref={ref}
        type="date"
        error={error}
        className={className}
        {...props}
      />
    );
  }
);