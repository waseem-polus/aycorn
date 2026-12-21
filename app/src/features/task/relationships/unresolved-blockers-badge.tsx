import { OctagonMinusIcon } from "lucide-react";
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
 * it lists them, each a link with the linked-task menu. Hidden at zero.
 */
export function UnresolvedBlockersBadge({
  taskId,
  count,
}: {
  taskId: number;
  count: number;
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
    </LinkedTasksPeek>
  );
}
