interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  href?: string;
}

export function Card({
  children,
  className = "",
  hover = true,
  href,
}: CardProps) {
  const baseClasses = `p-4 flex items-start justify-between glass-card-light rounded-lg shadow-xl ${hover ? "hover:shadow-2xl transition-all duration-300" : ""}`;

  if (href) {
    return (
      <a href={href} className={`block ${baseClasses} ${className}`}>
        {children}
      </a>
    );
  }

  return <div className={`${baseClasses} ${className}`}>{children}</div>;
}
