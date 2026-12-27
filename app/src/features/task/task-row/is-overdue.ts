import { startOfDay } from "date-fns";
import type { Task } from "@/types/types";

/**
 * Overdue once the planned span has fully passed: a span still running
 * (started earlier, ends today or later) is not overdue.
 */
export const isOverdue = (task: Task) => {
  const plannedUntil = task.TimePlannedEnd ?? task.TimePlannedStart;
  return !!(
    plannedUntil &&
    !task.TimeCompleted &&
    new Date(plannedUntil) < startOfDay(new Date())
  );
};
