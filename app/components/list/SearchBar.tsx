import { LuSearch, LuX } from "react-icons/lu";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder: string;
  className?: string;
}

export function SearchBar({ 
  value, 
  onChange, 
  onClear, 
  placeholder, 
  className = "" 
}: SearchBarProps) {
  return (
    <div className={`glass-card border-b border-white/10 ${className}`}>
      <div className="px-4 py-3">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <LuSearch className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="block w-full pl-10 pr-10 py-3 bg-white/10 border border-white/20 rounded-lg text-base placeholder-gray-400 text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white/20 transition-all"
            placeholder={placeholder}
          />
          {value && (
            <button
              onClick={onClear}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              aria-label="Clear search"
            >
              <LuX className="h-5 w-5 text-gray-400 hover:text-gray-300" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}