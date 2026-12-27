import { BanIcon, OctagonMinusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { priorityOutlineBadgeClass } from "@/features/task/properties/task-priority-palette";
import { LinkedTasksPeek } from "@/features/task/relationships/linked-tasks-peek";
import type { TaskRelationship } from "@/types/types";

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
      icon={<OctagonMinusIcon className="text-destructive" />}
      filter={isUnresolvedBlocker}
    >
      {variant === "strip" ? (
        <button
          type="button"
          aria-label={label}
          className="flex w-full basis-full cursor-pointer items-center justify-center gap-1.5 border-t border-destructive/40 bg-destructive/10 px-4 py-2 text-xs font-semibold text-destructive outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50 max-md:min-h-11"
        >
          <BanIcon className="size-3" />
          {count} blocker{count === 1 ? "" : "s"}
        </button>
      ) : (
        <Badge
          asChild
          variant="outline"
          className={`shrink-0 cursor-pointer gap-1 px-1.5 ${priorityOutlineBadgeClass("Urgent")}`}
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
