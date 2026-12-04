export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 24" className={className} aria-hidden="true" focusable="false">
      <circle cx="11.5" cy="12" r="7.5" fill="none" stroke="var(--wine)" strokeWidth="2" />
      <circle cx="20.5" cy="12" r="7.5" fill="none" stroke="var(--ink)" strokeWidth="2" />
    </svg>
  );
}
