export function Mark({ className = "h-7 w-7", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect width="32" height="32" rx="8" className="fill-ink" />
      <path d="M7 12.5h18" className="stroke-canvas" strokeWidth="2" strokeLinecap="round" />
      <path d="M7 19.5h18" className="stroke-teal" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 12.5c2.4 2.3 3.6 4.7 6 7" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
