import type { ReactNode } from "react";
import { CalendarIcon } from "lucide-react";
import {
  planHeadline,
  planLateness,
  type DatePlan,
} from "@/features/task/date-plan/date-plan";
import { planTimeline } from "@/features/task/date-plan/date-plan-timeline";
import { DatePlanBar } from "@/features/task/date-plan/date-plan-overview/date-plan-bar";
import { cn } from "@/lib/utils";

/** A plan's countdown over its timeline: what every form of the widget shows. */
export function DatePlanOverview({
  plan,
  today,
  times,
  action,
}: {
  plan: DatePlan | null;
  today: Date;
  /** The planned ISO times, where the task has times of day. */
  times: { start: string | null; end: string | null };
  /** Sits at the end of the countdown's row. */
  action?: ReactNode;
}) {
  const lateness = planLateness(plan, today);

  return (
    <>
      <div className="flex items-center gap-2">
        <span
          aria-live="polite"
          className={cn(
            "flex min-w-0 flex-1 items-center gap-1.5 text-sm font-semibold tabular-nums",
            lateness === "overdue" && "text-destructive",
            lateness === "finishedLate" && "text-warning",
          )}
        >
          <CalendarIcon className="size-4 shrink-0" />
          {planHeadline(plan, today)}
        </span>
        {action}
      </div>

      {plan && <DatePlanBar timeline={planTimeline(plan, today, times)} />}
    </>
  );
}
