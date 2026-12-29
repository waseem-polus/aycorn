import type { DatePlan } from "@/features/task/date-plan/date-plan";
import { planTimeline } from "@/features/task/date-plan/date-plan-timeline";
import { PLAN_MINI_FILLS } from "@/features/task/date-plan/plan-fills";
import { cn } from "@/lib/utils";

/** The timeline's stretches alone: no dates, counts or marker. */
export function DatePlanMiniBar({
  plan,
  today,
}: {
  plan: DatePlan;
  today: Date;
}) {
  const { segments, split } = planTimeline(plan, today, {
    start: null,
    end: null,
  });
  // Neither stretch gets too thin to make out.
  const first = Math.min(Math.max(split, 20), 80);

  return (
    <span aria-hidden className="flex h-1.5 w-11 gap-px max-md:w-6">
      {segments.map((segment, index) => (
        <span
          key={segment.kind}
          className={cn(
            "h-full first:rounded-l-full last:rounded-r-full",
            PLAN_MINI_FILLS[segment.kind],
          )}
          style={{
            flex: segments.length === 1 ? 1 : index === 0 ? first : 100 - first,
          }}
        />
      ))}
    </span>
  );
}
