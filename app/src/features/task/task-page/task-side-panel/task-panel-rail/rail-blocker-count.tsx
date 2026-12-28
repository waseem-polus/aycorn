import { cn } from "@/lib/utils";
import type { RelationshipProgress } from "@/features/task/relationships/queries/useRelationshipProgress";
import { UNRESOLVED_FILL, UNRESOLVED_TEXT } from "@/features/task/relationships/progress-colors";

/** Past this many unresolved blockers the stack stops growing; the count doesn't. */
const MAX_PILLS = 12;

/**
 * The rail's blocker readout inside the Links tab: a countdown, not progress.
 * One red pill per blocker still unresolved (resolved ones simply drop off),
 * over that count. Shaped like the subtask pills so the two stacks read as a
 * set, while the red and the lack of empty pills tell them apart. The rail
 * renders it only while a blocker is unresolved; the hover card still has
 * resolved progress. Display-only: the tab is the click target.
 */
export function RailBlockerCount({
  progress,
}: {
  progress: Pick<RelationshipProgress, "done" | "total">;
}) {
  const unresolved = progress.total - progress.done;

  return (
    <span className="flex flex-col items-center gap-1.5">
      <span className="flex flex-col gap-0.5">
        {Array.from({ length: Math.min(unresolved, MAX_PILLS) }, (_, index) => (
          <span
            key={index}
            className={cn("h-1.5 w-6 rounded-full", UNRESOLVED_FILL)}
          />
        ))}
      </span>
      <span className={cn(
          "text-[0.65rem] leading-none tabular-nums",
          UNRESOLVED_TEXT,
        )}>
        {unresolved}
      </span>
    </span>
  );
}
