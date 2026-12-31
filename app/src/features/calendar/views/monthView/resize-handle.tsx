import { useContext } from "react";
import { MonthResizeContext } from "@/features/calendar/views/monthView/month-resize-context";
import type { ResizeEdge } from "@/features/calendar/views/monthView/use-month-resize";
import { cn } from "@/lib/utils";
import type { ChecklistTask } from "@/types/types";

/**
 * The strip along a card's side edge that stretches the task over more days.
 * Its grip shows only while the pointer is there: in the margin beside the
 * card, or the card's own padding.
 */
export function ResizeHandle({
  task,
  edge,
}: {
  task: ChecklistTask;
  edge: ResizeEdge;
}) {
  const { resizing, startResize } = useContext(MonthResizeContext);
  const active = resizing?.task.ID === task.ID && resizing.edge === edge;

  return (
    <span
      data-resize-handle={edge}
      // Outside the card, so pressing it mustn't count as clicking away.
      data-keep-selection=""
      title={`Drag to change the ${edge} date`}
      className={cn(
        "group/handle absolute inset-y-0 flex w-3.5 cursor-ew-resize touch-none items-center",
        edge === "start"
          ? "-left-2 justify-start pl-0.5"
          : "-right-2 justify-end pr-0.5",
      )}
      onPointerDown={(e) => {
        // A modified press belongs to multi-select.
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        e.stopPropagation();
        startResize(task, edge, { x: e.clientX, y: e.clientY });
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <span
        className={cn(
          "h-6 w-1 rounded-full bg-primary opacity-0 transition-[opacity,height] group-hover/handle:h-9 group-hover/handle:opacity-100",
          active && "h-9 opacity-100",
        )}
      />
    </span>
  );
}
