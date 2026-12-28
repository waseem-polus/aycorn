import { cn } from "@/lib/utils";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { DONE_FILL, TRACK_FILL } from "@/features/task/relationships/progress-colors";

/** Past this many subtasks the pills stand for a share, not one each. */
const MAX_PILLS = 12;

/**
 * How many of `pills` to fill: exact when each pill is one subtask, otherwise
 * rounded, but never all of them before every subtask is done nor none once
 * one is.
 */
const filledPills = (done: number, total: number, pills: number) => {
  if (pills === total) return done;
  const rounded = Math.round((done / total) * pills);
  if (done > 0 && rounded === 0) return 1;
  if (done < total && rounded === pills) return pills - 1;
  return rounded;
};

/**
 * The rail's subtask readout inside the Links tab: a stack of short
 * horizontal pills, one per subtask (or a share of
 * them past twelve), filled from the bottom as subtasks get done, in the task
 * rows' progress colors, over a done/total count. Stacking keeps it short and
 * uses the rail's width. Display-only: the tab is the click target and its
 * hover card has the details.
 */
export function RailSubtaskProgress({
  progress,
}: {
  progress: Pick<RelationshipProgress, "done" | "total">;
}) {
  const pills = Math.min(progress.total, MAX_PILLS);
  const filled = filledPills(progress.done, progress.total, pills);

  return (
    <span className="flex flex-col items-center gap-1.5">
      {/* Reversed, so the first (filled) pills sit at the bottom. */}
      <span className="flex flex-col-reverse gap-0.5">
        {Array.from({ length: pills }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 w-6 rounded-full transition-colors",
              index < filled ? DONE_FILL : TRACK_FILL,
            )}
          />
        ))}
      </span>
      <span className="text-[0.65rem] leading-none tabular-nums">
        {progress.done}/{progress.total}
      </span>
    </span>
  );
}
