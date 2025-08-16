interface CheckboxProps {
  id: string;
  name: string;
  label: string;
  helpText?: string;
  defaultChecked?: boolean;
  error?: string;
}

export function Checkbox({ id, name, label, helpText, defaultChecked, error }: CheckboxProps) {
  return (
    <div className="flex items-start">
      <div className="flex items-center h-5">
        <input
          type="checkbox"
          id={id}
          name={name}
          defaultChecked={defaultChecked}
          className={`w-4 h-4 text-indigo-600 bg-white/10 border rounded focus:ring-indigo-500 focus:ring-2 ${
            error ? 'border-red-400/50' : 'border-white/20'
          }`}
        />
      </div>
      <div className="ml-3 text-sm">
        <label htmlFor={id} className="font-medium text-gray-200">
          {label}
        </label>
        {helpText && (
          <p className="text-gray-400 text-xs mt-1">{helpText}</p>
        )}
        {error && (
          <p className="text-red-300 text-xs mt-1">{error}</p>
        )}
      </div>
    </div>
  );
}