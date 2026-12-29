// What the date plan card shows, worked out from a task's planned dates. Pure,
// so every state can be checked without rendering.

import {
  differenceInCalendarDays,
  isAfter,
  isBefore,
  isSameDay,
  startOfDay,
} from "date-fns";

export type DatePlan = {
  /** First and last planned day, at local midnight. */
  start: Date;
  end: Date;
  /** The day the task was completed, if it was. */
  completed: Date | null;
};

export type PlanStatus =
  "unscheduled" | "upcoming" | "active" | "overdue" | "done";

export const toDatePlan = (
  start: string | null,
  end: string | null,
  completed: string | null,
): DatePlan | null => {
  const from = start ?? end;
  const to = end ?? start;
  if (!from || !to) return null;
  const first = startOfDay(new Date(from));
  const last = startOfDay(new Date(to));
  return {
    start: first,
    end: isBefore(last, first) ? first : last,
    completed: completed ? startOfDay(new Date(completed)) : null,
  };
};

export const planStatus = (plan: DatePlan | null, today: Date): PlanStatus => {
  if (!plan) return "unscheduled";
  if (plan.completed) return "done";
  if (isBefore(plan.end, today)) return "overdue";
  return isAfter(plan.start, today) ? "upcoming" : "active";
};

/**
 * How late a plan is. An overdue task still needs doing and reads in red; one
 * finished late is history, and reads as a warning.
 */
export const planLateness = (
  plan: DatePlan | null,
  today: Date,
): "overdue" | "finishedLate" | null => {
  if (planStatus(plan, today) === "overdue") return "overdue";
  return plan?.completed && isAfter(plan.completed, plan.end)
    ? "finishedLate"
    : null;
};

export const days = (count: number) =>
  `${count} ${count === 1 ? "day" : "days"}`;

export const planHeadline = (plan: DatePlan | null, today: Date): string => {
  if (!plan) return "Not scheduled";
  const status = planStatus(plan, today);
  if (status === "done") {
    const early = differenceInCalendarDays(plan.end, plan.completed!);
    if (early === 0) return "Done on time";
    return `Done ${days(Math.abs(early))} ${early > 0 ? "early" : "late"}`;
  }
  if (status === "overdue") {
    return `${days(differenceInCalendarDays(today, plan.end))} overdue`;
  }
  if (status === "upcoming") {
    const wait = differenceInCalendarDays(plan.start, today);
    const verb = isSameDay(plan.start, plan.end) ? "Due" : "Starts";
    return wait === 1 ? `${verb} tomorrow` : `${verb} in ${days(wait)}`;
  }
  const left = differenceInCalendarDays(plan.end, today);
  return left === 0 ? "Due today" : `${days(left)} left`;
};

/** The headline cut down to fit a chip: "31d left", "9d late". */
export const planShortLabel = (plan: DatePlan, today: Date): string => {
  const status = planStatus(plan, today);
  if (status === "done") {
    const early = differenceInCalendarDays(plan.end, plan.completed!);
    if (early === 0) return "On time";
    return `${Math.abs(early)}d ${early > 0 ? "early" : "late"}`;
  }
  if (status === "overdue") {
    return `${differenceInCalendarDays(today, plan.end)}d overdue`;
  }
  if (status === "upcoming") {
    return `in ${differenceInCalendarDays(plan.start, today)}d`;
  }
  const left = differenceInCalendarDays(plan.end, today);
  return left === 0 ? "Due today" : `${left}d left`;
};
