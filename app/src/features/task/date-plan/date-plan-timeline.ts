// The progress bar's contents. It runs from where the plan starts (or today,
// before then) to where it ends (or today or the completion day, once later).

import {
  differenceInCalendarDays,
  format,
  isBefore,
  isSameDay,
} from "date-fns";
import { days, type DatePlan } from "@/features/task/date-plan/date-plan";

export type PlanSegment = {
  kind: "wait" | "worked" | "planned" | "spare" | "over" | "finishedLate";
  label: string;
  /** Extra words, shown only when the segment is wide enough for them. */
  suffix?: string;
  tip: string;
};

/** The bar's two ends, and the one place its segments can meet. */
export type PlanSpot = "start" | "join" | "end";

export type PlanStamp = {
  at: PlanSpot;
  date: string;
  /** What the date is; more than one thing can fall on it. */
  tip: string;
  late: boolean;
};

export type PlanTimeline = {
  /** One segment, or two meeting at `split`. */
  segments: PlanSegment[];
  /** Where they meet, as a percentage of the bar. */
  split: number;
  /** Today while the task is open, the completion day once it isn't. */
  marker: { at: PlanSpot; done: boolean; tip: string };
  stamps: PlanStamp[];
};

type PlanTimes = { start: string | null; end: string | null };

export const planTimeline = (
  plan: DatePlan,
  today: Date,
  times: PlanTimes,
): PlanTimeline => {
  const { start, end, completed: done } = plan;
  const upcoming = !done && isBefore(today, start);
  const early = !!done && isBefore(done, start);
  const first = upcoming ? today : early ? done : start;
  const lastDone = done ?? today;
  const last = isBefore(end, lastDone) ? lastDone : end;

  // Positions count whole days from the bar's left edge; a day ends at +1.
  const offset = (date: Date) => differenceInCalendarDays(date, first);
  const total = offset(last) + 1;
  const planFrom = offset(start);
  const planUntil = offset(end) + 1;
  const mark = done
    ? early
      ? 0
      : offset(done) + 1
    : upcoming
      ? 0
      : offset(today) + 1;
  const points = [...new Set([0, planFrom, planUntil, mark, total])].sort(
    (a, b) => a - b,
  );
  const spot = (at: number): PlanSpot =>
    at === 0 ? "start" : at === total ? "end" : "join";

  const segment = (from: number, to: number): PlanSegment => {
    const count = to - from;
    if (to <= planFrom) {
      if (done) {
        return {
          kind: "wait",
          label: `${count}d early`,
          tip: `Finished ${days(count)} before the planned day`,
        };
      }
      const wait = differenceInCalendarDays(start, today);
      return {
        kind: "wait",
        label: `in ${wait}d`,
        tip: `Not started · ${days(wait)} until the planned start`,
      };
    }
    if (from >= planUntil) {
      return {
        kind: done ? "finishedLate" : "over",
        label: `${count}d late`,
        suffix: done ? undefined : " so far",
        tip: `Worked past the plan · ${days(count)}${done ? "" : " so far"}`,
      };
    }
    if (done && from >= mark) {
      return {
        kind: "spare",
        label: early ? `${count}d` : `${count}d early`,
        tip: `Planned, not needed · ${days(count)}`,
      };
    }
    if (!upcoming && to <= mark) {
      return {
        kind: "worked",
        label: `${count}d`,
        tip: `Planned and worked · ${days(count)}`,
      };
    }
    return {
      kind: "planned",
      label: upcoming ? `${count}d` : `${count}d left`,
      tip: `Planned, still ahead · ${days(count)}`,
    };
  };

  const clock = (...isoTimes: (string | null)[]) => {
    const shown = isoTimes
      .filter((t): t is string => t !== null)
      .map((t) => format(new Date(t), "h:mm a"));
    return shown.length ? ` ${shown.join(" – ")}` : "";
  };

  type Mark = { at: number; name: string; date: Date };
  const marks: Mark[] = [];
  const put = (at: number, name: string, date: Date) =>
    marks.push({ at, name, date });

  if (isSameDay(start, end)) {
    // One planned day is one date, not a start and an end.
    if (upcoming) put(0, "Today", today);
    const name = `Planned day${clock(times.start, times.end)}`;
    put(upcoming || early ? total : 0, name, start);
  } else {
    if (upcoming) put(0, "Today", today);
    put(planFrom, `Planned start${clock(times.start)}`, start);
    put(planUntil, `Planned end${clock(times.end)}`, end);
  }
  if (done) put(mark, "Completed", done);
  else if (!upcoming) put(mark, "Today", today);

  // The same day everywhere is said once, over the marker at the right.
  const oneDay = marks.every((m) => isSameDay(m.date, marks[0].date));
  const spots: PlanSpot[] = ["start", "join", "end"];
  const stamps = spots.flatMap((at): PlanStamp[] => {
    const group = marks.filter((m) => (oneDay ? "end" : spot(m.at)) === at);
    if (!group.length) return [];
    const { date } = group[group.length - 1];
    // A date a few weeks into the new year needs no year to be understood.
    const needsYear =
      date.getFullYear() !== today.getFullYear() &&
      Math.abs(differenceInCalendarDays(date, today)) > 180;
    const reached = group.some(
      (m) => m.name === "Today" || m.name === "Completed",
    );
    return [
      {
        at,
        date: format(date, needsYear ? "EEE, MMM d, yyyy" : "EEE, MMM d"),
        tip: [...new Set(group.map((m) => m.name))].join(" · "),
        late: reached && isBefore(end, date),
      },
    ];
  });

  return {
    segments: points.slice(1).map((to, i) => segment(points[i], to)),
    split: points.length > 2 ? (points[1] / total) * 100 : 100,
    marker: {
      at: spot(mark),
      done: !!done,
      tip: done
        ? `Completed ${format(done, "EEE, MMM d")}`
        : `Today, ${format(today, "EEE, MMM d")}`,
    },
    stamps,
  };
};
