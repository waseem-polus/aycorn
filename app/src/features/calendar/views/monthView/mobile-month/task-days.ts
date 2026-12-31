import { differenceInCalendarDays, parseISO } from "date-fns";
import type { CalendarDateField } from "@/features/calendar/date-field";
import {
  getTaskEndDate,
  getTaskStartDate,
} from "@/features/calendar/interfaces";
import type { Task } from "@/types/types";

/** How many days a task reaches before and after `day`. Negative when it doesn't touch it. */
export const spanAround = (task: Task, day: Date, field: CalendarDateField) => ({
  before: differenceInCalendarDays(day, parseISO(getTaskStartDate(task, field))),
  after: differenceInCalendarDays(parseISO(getTaskEndDate(task, field)), day),
});

/** The tasks on `day`, in the order given. A task spanning days is on each of them. */
export const tasksOnDay = <T extends Task>(
  tasks: T[],
  day: Date,
  field: CalendarDateField,
) =>
  tasks.filter((task) => {
    const { before, after } = spanAround(task, day, field);
    return before >= 0 && after >= 0;
  });
