// Shows that something is happening. The text matters most: with reduced motion
// the circle stands still.
export function LoadingIndicator({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className="size-4.5 shrink-0 animate-spin"
      >
        {/* An open circle that does not quite meet, as if drawn by hand. */}
        <path
          d="M16.8 7.2C15 3.4 10.6 1.9 6.9 3.8 3 5.8 1.7 10.4 3.7 14c2 3.5 6.4 4.6 9.9 2.6 1.4-.8 2.4-1.9 3-3.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      {children}
    </span>
  );
}
