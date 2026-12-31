import { addDays, differenceInCalendarDays, max, startOfDay } from "date-fns";
import { MonthTaskCard } from "@/features/calendar/views/monthView/month-task-card";
import type { Resizing } from "@/features/calendar/views/monthView/use-month-resize";
import { toApiDate } from "@/utils/date";

/** How far a card sits in from the cell at a task's real start or end. */
const INSET = 8;

/**
 * The stretched card's piece for one week, placed from that week's Sunday cell.
 * Every week has one, closed up where the range doesn't reach, so the card
 * eases open and shut as the edge is dragged instead of popping.
 */
export function ResizePreview({
  resizing,
  weekStart,
  row,
}: {
  resizing: Resizing;
  weekStart: Date;
  row: number;
}) {
  const start = startOfDay(resizing.start);
  const end = startOfDay(resizing.end);
  const weekEnd = addDays(weekStart, 6);

  // Columns the piece runs between: 0–0 for a week past the range's end, 7–7
  // for one before its start, so it closes toward the side it left by.
  const column = (day: Date, after: number) =>
    Math.min(Math.max(differenceInCalendarDays(day, weekStart) + after, 0), 7);
  const from = column(start, 0);
  const to = column(end, 1);
  const days = to - from;

  const left = start >= weekStart ? INSET : 0;
  const right = end <= weekEnd ? INSET : 0;
  // Every column but Sunday's starts with a border the card sits inside.
  const border = from > 0 ? 1 : 0;

  return (
    <div
      className="absolute inset-x-0 z-20"
      // Rows are a card (h-14) and the gap (1.5) apart.
      style={{ top: `calc(${row} * 3.875rem)` }}
    >
      <MonthTaskCard
        task={{
          ...resizing.task,
          TimePlannedStart: toApiDate(resizing.start),
          TimePlannedEnd: toApiDate(resizing.end),
        }}
        cellDate={days > 0 ? max([start, weekStart]) : weekStart}
        previewStyle={
          days > 0
            ? {
                marginLeft: `calc(${from * 100}% + ${left + border}px)`,
                width: `calc(${days * 100}% - ${left + right + border}px)`,
                opacity: 1,
              }
            : {
                marginLeft: `calc(${from * 100}% + 0px)`,
                width: "calc(0% - 0px)",
                opacity: 0,
                visibility: "hidden",
              }
        }
      />
    </div>
  );
}
