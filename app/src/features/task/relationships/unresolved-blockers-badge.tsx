import { Badge } from "@/components/ui/badge";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { OctagonMinusIcon } from "lucide-react";
import { priorityOutlineBadgeClass } from "@/features/task/properties/task-priority-palette";
import { BlockersHoverContent } from "@/features/task/relationships/unresolved-blockers-badge/blockers-hover-content";

const blockerLabel = (count: number) =>
  `${count} unresolved blocker${count === 1 ? "" : "s"}`;

/**
 * A compact red count of the task's unresolved blockers. Hovering or focusing
 * it lists them; the list is fetched only when the card opens. Hidden at zero.
 */
export function UnresolvedBlockersBadge({
  taskId,
  count,
}: {
  taskId: number;
  count: number;
}) {
  if (count === 0) return null;

  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <Badge
          variant="outline"
          tabIndex={0}
          aria-label={blockerLabel(count)}
          className={`shrink-0 gap-1 px-1.5 ${priorityOutlineBadgeClass("Urgent")}`}
        >
          <OctagonMinusIcon />
          <span className="font-semibold tabular-nums">{count}</span>
        </Badge>
      </HoverCardTrigger>
      <HoverCardContent
        align="start"
        className="w-72 p-0"
        // The card is portalled, but React events still bubble to the row,
        // whose click opens the task drawer.
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <BlockersHoverContent taskId={taskId} title={blockerLabel(count)} />
      </HoverCardContent>
    </HoverCard>
  );
}
