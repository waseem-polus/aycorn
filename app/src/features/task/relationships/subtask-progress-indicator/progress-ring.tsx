import { DONE_STROKE, TRACK_STROKE } from "@/features/task/relationships/progress-colors";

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
        className={TRACK_STROKE}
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
          className={DONE_STROKE}
        />
      )}
    </svg>
  );
}
