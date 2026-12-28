/** A small circular progress bar, filled clockwise from the top. */
export function ProgressRing({ done, total }: { done: number; total: number }) {
  const percent = total > 0 ? (done / total) * 100 : 0;

  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-3.5 shrink-0 -rotate-90"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        strokeWidth="3"
        className="stroke-muted-foreground/25 dark:stroke-accent"
      />
      {/* pathLength makes the dash a percentage of the circle. */}
      {percent > 0 && (
        <circle
          cx="8"
          cy="8"
          r="6"
          fill="none"
          strokeWidth="3"
          pathLength="100"
          strokeDasharray={`${percent} 100`}
          className="stroke-primary"
        />
      )}
    </svg>
  );
}
