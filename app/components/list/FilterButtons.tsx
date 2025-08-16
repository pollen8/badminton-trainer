interface FilterButtonsProps {
  options: string[];
  selected: string;
  onChange: (option: string) => void;
  formatLabel?: (option: string) => string;
  className?: string;
}

export function FilterButtons({ 
  options, 
  selected, 
  onChange, 
  formatLabel = (option) => option,
  className = "" 
}: FilterButtonsProps) {
  return (
    <div className={`flex gap-2 overflow-x-auto pb-1 ${className}`}>
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onChange(option)}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            selected === option
              ? 'bg-gradient-to-r from-indigo-500/30 to-slate-500/30 text-indigo-200 border-2 border-indigo-400/50 shadow-lg'
              : 'bg-white/10 text-gray-300 border-2 border-transparent hover:bg-white/20 hover:text-white'
          }`}
        >
          {formatLabel(option)}
        </button>
      ))}
    </div>
  );
}