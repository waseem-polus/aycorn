import { endOfWeek, parseISO, startOfDay, startOfWeek } from "date-fns";
import type { CalendarDateField } from "@/features/calendar/date-field";
import {
  getTaskEndDate,
  getTaskStartDate,
} from "@/features/calendar/interfaces";
import type { ChecklistTask } from "@/types/types";

/**
 * The row a resized card floats in during the week of `date`. It keeps its own
 * row where the task already was. Elsewhere it takes the first free one, never
 * below the week's last, which would hang it over into the next week.
 */
export const previewRow = ({
  date,
  taskId,
  events,
  positions,
  dateField,
}: {
  date: Date;
  taskId: number;
  events: ChecklistTask[];
  positions: Record<string, number>;
  dateField: CalendarDateField;
}) => {
  const weekStart = startOfWeek(date);
  const weekEnd = endOfWeek(date);

  const inWeek = events
    .map((event) => ({
      id: event.ID,
      row: positions[event.ID] ?? -1,
      start: startOfDay(parseISO(getTaskStartDate(event, dateField))),
      end: startOfDay(parseISO(getTaskEndDate(event, dateField))),
    }))
    .filter((e) => e.row >= 0 && e.start <= weekEnd && e.end >= weekStart);

  const own = inWeek.find((e) => e.id === taskId);
  if (own) return own.row;

  const taken = new Set(inWeek.map((e) => e.row));
  const lastRow = Math.max(0, ...taken);
  let free = 0;
  while (taken.has(free)) free++;
  return Math.min(free, lastRow);
};
