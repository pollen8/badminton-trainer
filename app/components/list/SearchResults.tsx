interface SearchResultsProps {
  searchQuery: string;
  count: number;
  itemName: string;
  filterName?: string;
  className?: string;
}

export function SearchResults({ 
  searchQuery, 
  count, 
  itemName, 
  filterName,
  className = "" 
}: SearchResultsProps) {
  if (!searchQuery || count === 0) return null;

  return (
    <div className={`mb-4 px-1 ${className}`}>
      <p className="text-sm text-gray-300">
        Found {count} {itemName}{count !== 1 ? 's' : ''} matching "{searchQuery}"
        {filterName && filterName !== "all" && (
          <span> in {filterName}</span>
        )}
      </p>
    </div>
  );
}