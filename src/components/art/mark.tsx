/** Original mark: five stars joined into a kite. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <path d="M20 4 34 17 20 27 7 15Zm0 23-5 9M20 4v23" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <g fill="currentColor"><circle cx="34" cy="17" r="3" /><circle cx="7" cy="15" r="3" /><circle cx="20" cy="27" r="3" /><circle cx="15" cy="36" r="2.2" /></g>
      <circle cx="20" cy="4.5" r="4" fill="var(--accent)" />
    </svg>
  );
}
