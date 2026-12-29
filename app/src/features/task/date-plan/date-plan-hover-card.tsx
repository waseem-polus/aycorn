import type { ReactElement, SyntheticEvent } from "react";
import { startOfDay } from "date-fns";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { planStatus, toDatePlan } from "@/features/task/date-plan/date-plan";
import { DatePlanOverview } from "@/features/task/date-plan/date-plan-overview";
import { cn } from "@/lib/utils";

// The card is portalled, but its events still bubble to the row or card it
// hangs from, which would open the task or start a drag.
const keep = (e: SyntheticEvent) => e.stopPropagation();

/**
 * The date plan, read-only, on hovering a date in a list row or board card.
 * Touch has no hover, so a tap stays with the task underneath.
 */
export function DatePlanHoverCard({
  start,
  end,
  hasStartTime,
  hasEndTime,
  completed,
  children,
}: {
  start: string | null;
  end: string | null;
  hasStartTime: boolean;
  hasEndTime: boolean;
  completed: string | null;
  /** The date being hovered: a single element. */
  children: ReactElement;
}) {
  const today = startOfDay(new Date());
  const plan = toDatePlan(start, end, completed);

  return (
    <HoverCard openDelay={300} closeDelay={100}>
      <HoverCardTrigger asChild>{children}</HoverCardTrigger>
      <HoverCardContent
        className={cn(
          "flex w-80 cursor-default flex-col gap-2.5 px-3 py-2.5",
          // Over the popover's own background, not the see-through tint alone.
          planStatus(plan, today) === "overdue" &&
            "border-destructive/20 bg-[color-mix(in_oklab,var(--destructive)_10%,var(--popover))]",
        )}
        onClick={keep}
        onPointerDown={keep}
        onKeyDown={keep}
        onContextMenu={keep}
      >
        <DatePlanOverview
          plan={plan}
          today={today}
          times={{
            start: hasStartTime ? start : null,
            end: hasEndTime ? end : null,
          }}
        />
      </HoverCardContent>
    </HoverCard>
  );
}
