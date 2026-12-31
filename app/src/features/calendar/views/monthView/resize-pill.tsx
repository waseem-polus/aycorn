import { differenceInCalendarDays } from "date-fns";
import { createPortal } from "react-dom";
import type { Resizing } from "@/features/calendar/views/monthView/use-month-resize";
import { formatMonthDay } from "@/utils/date";
import { pluralize } from "@/utils/pluralize";

/** Follows the pointer while an edge is dragged, naming the new range. */
export function ResizePill({ resizing }: { resizing: Resizing }) {
  const { start, end, pointer } = resizing;
  if (!pointer) return null;
  const days = differenceInCalendarDays(end, start) + 1;

  return createPortal(
    <div
      role="status"
      className="pointer-events-none fixed z-50 -translate-x-1/2 whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-xs font-medium text-popover-foreground shadow-md"
      style={{ left: pointer.x, top: pointer.y - 40 }}
    >
      {days > 1
        ? `${formatMonthDay(start)} – ${formatMonthDay(end)}`
        : formatMonthDay(start)}
      <span className="ml-2 text-muted-foreground">
        {pluralize(days, "day")}
      </span>
    </div>,
    document.body,
  );
}
