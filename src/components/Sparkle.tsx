export function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0c0 5.2 1.2 8.1 3 9.8 1.9 1.9 4.8 3 9 3-4.2 0-7.1 1.2-9 3-1.8 1.7-3 4.6-3 9.2 0-4.6-1.2-7.5-3-9.2-1.9-1.8-4.8-3-9-3 4.2 0 7.1-1.1 9-3C10.8 8.1 12 5.2 12 0z" />
    </svg>
  );
}
