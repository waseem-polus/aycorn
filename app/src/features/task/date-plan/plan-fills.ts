import type { PlanSegment } from "@/features/task/date-plan/date-plan-timeline";

/** How each kind of stretch is filled, on the timeline and its miniature. */
export const PLAN_FILLS: Record<PlanSegment["kind"], string> = {
  wait: "stripes-waiting",
  worked: "bg-primary text-primary-foreground",
  planned: "bg-primary/40",
  spare: "stripes-spare",
  over: "bg-overrun text-overrun-foreground",
  finishedLate: "bg-warning-fill text-warning-fill-foreground",
};

/** The same kinds, brighter: the miniature is tiny and sits on a tinted badge. */
export const PLAN_MINI_FILLS: Record<PlanSegment["kind"], string> = {
  wait: "bg-[repeating-linear-gradient(135deg,var(--muted-foreground)_0_2px,transparent_2px_4px)]",
  worked: "bg-success",
  planned: "bg-success/45",
  spare:
    "bg-[repeating-linear-gradient(135deg,var(--success)_0_2px,transparent_2px_4px)]",
  over: "bg-destructive",
  finishedLate: "bg-warning",
};
