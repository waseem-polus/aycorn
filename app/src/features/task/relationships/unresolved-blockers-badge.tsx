import { BanIcon, OctagonMinusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LinkedTasksPeek } from "@/features/task/relationships/linked-tasks-peek";
import { cn } from "@/lib/utils";
import type { TaskRelationship } from "@/types/types";
import { UNRESOLVED_ICON, UNRESOLVED_TINT } from "@/features/task/relationships/progress-colors";

const blockerLabel = (count: number) =>
  `${count} unresolved blocker${count === 1 ? "" : "s"}`;

const isUnresolvedBlocker = (rel: TaskRelationship) =>
  rel.Type.Behavior === "blocking" &&
  rel.Direction === "to" &&
  !rel.Other.IsDone;

/**
 * A compact red count of the task's unresolved blockers. Hovering or pressing
 * it lists them, each a link with the linked-task menu. Hidden at zero. The
 * "strip" variant spells the count out across the foot of a card.
 */
export function UnresolvedBlockersBadge({
  taskId,
  count,
  variant = "badge",
}: {
  taskId: number;
  count: number;
  variant?: "badge" | "strip";
}) {
  if (count === 0) return null;

  const label = blockerLabel(count);

  return (
    <LinkedTasksPeek
      taskId={taskId}
      title={label}
      icon={<OctagonMinusIcon className={UNRESOLVED_ICON} />}
      filter={isUnresolvedBlocker}
    >
      {variant === "strip" ? (
        <button
          type="button"
          aria-label={label}
          className={cn(
            "flex w-full basis-full cursor-pointer items-center justify-center gap-1.5 border-t px-4 py-1 text-xs font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50 max-md:min-h-11",
            UNRESOLVED_TINT,
          )}
        >
          <BanIcon className="size-3" />
          {count} blocker{count === 1 ? "" : "s"}
        </button>
      ) : (
        <Badge
          asChild
          variant="outline"
          className={cn("shrink-0 cursor-pointer gap-1 px-1.5", UNRESOLVED_TINT)}
        >
          <button type="button" aria-label={label}>
            <OctagonMinusIcon />
            <span className="font-semibold tabular-nums">{count}</span>
          </button>
        </Badge>
      )}
    </LinkedTasksPeek>
  );
}
