import { useContext } from "react";
import {
  addDays,
  differenceInCalendarDays,
  isBefore,
  startOfDay,
} from "date-fns";
import { TaskContext } from "@/contexts/task/TaskContext";
import { toApiDate } from "@/utils/date";
import type { ChecklistTask, Task } from "@/types/types";

/** `day` at the wall-clock time of `timeOf`, or at midnight without one. */
const onDay = (day: Date, timeOf: string | null): string => {
  const date = startOfDay(day);
  if (timeOf) {
    const time = new Date(timeOf);
    date.setHours(time.getHours(), time.getMinutes(), 0, 0);
  }
  return toApiDate(date);
};

/** Saves new planned days for the open task, keeping any times of day. */
export const useTaskPlanDates = (onChange: (task: Task) => void) => {
  const { state: task, setState: setTask } = useContext(TaskContext);
  const startTime = task.HasTimePlannedStart ? task.TimePlannedStart : null;
  const endTime = task.HasTimePlannedEnd ? task.TimePlannedEnd : null;

  /** Plans the task from `from` through `to`; a single day has no end. */
  const setDays = (from: Date, to: Date) => {
    const single = differenceInCalendarDays(to, from) === 0;
    // A single day keeps an end only to hold its end time.
    const hasEnd = !single || endTime !== null;
    const start = onDay(from, startTime);
    let end = hasEnd ? onDay(to, endTime) : null;
    if (end && isBefore(new Date(end), new Date(start))) end = start;
    const updated: ChecklistTask = {
      ...(task as ChecklistTask),
      TimePlannedStart: start,
      TimePlannedEnd: end,
      HasTimePlannedStart: startTime !== null,
      HasTimePlannedEnd: end !== null && endTime !== null,
    };
    setTask(updated);
    onChange(updated);
  };

  const planned = task.TimePlannedStart ?? task.TimePlannedEnd;
  const until = task.TimePlannedEnd ?? task.TimePlannedStart;
  const length =
    planned && until
      ? Math.max(
          differenceInCalendarDays(new Date(until), new Date(planned)),
          0,
        )
      : 0;

  /** Moves the whole plan so it starts on `day`. */
  const moveTo = (day: Date) => setDays(day, addDays(day, length));

  return { moveTo };
};
