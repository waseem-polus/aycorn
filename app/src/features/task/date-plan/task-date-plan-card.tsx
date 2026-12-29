import { useContext, type RefObject } from "react";
import { startOfDay } from "date-fns";
import { CalendarIcon, PencilIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskContext } from "@/contexts/task/TaskContext";
import {
  planHeadline,
  planStatus,
  toDatePlan,
} from "@/features/task/date-plan/date-plan";
import { planTimeline } from "@/features/task/date-plan/date-plan-timeline";
import { useTaskPlanDates } from "@/features/task/date-plan/hooks/useTaskPlanDates";
import { DatePlanActions } from "@/features/task/date-plan/task-date-plan-card/date-plan-actions";
import { DatePlanBar } from "@/features/task/date-plan/task-date-plan-card/date-plan-bar";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/types";

/**
 * The open task's planned dates: a countdown over a timeline. An unscheduled
 * task that isn't completed gets date suggestions instead.
 */
export function TaskDatePlanCard({
  onChange,
  propertiesRef,
  className,
}: {
  onChange: (task: Task) => void;
  /** Holds the date property, whose picker the edit button opens. */
  propertiesRef: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const { state: task } = useContext(TaskContext);
  const { moveTo } = useTaskPlanDates(onChange);
  const today = startOfDay(new Date());
  const plan = toDatePlan(
    task.TimePlannedStart,
    task.TimePlannedEnd,
    task.TimeCompleted,
  );
  const overdue = planStatus(plan, today) === "overdue";
  const late = overdue || (!!plan?.completed && plan.completed > plan.end);

  const openPicker = () => {
    const trigger = propertiesRef.current?.querySelector<HTMLElement>("#date");
    trigger?.focus();
    trigger?.click();
  };

  return (
    <section
      aria-label="Date plan"
      className={cn(
        "flex flex-col gap-2.5 rounded-lg border px-3 py-2.5",
        overdue && "border-destructive/20 bg-destructive/10",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span
          aria-live="polite"
          className={cn(
            "flex min-w-0 flex-1 items-center gap-1.5 text-sm font-semibold tabular-nums",
            late && "text-destructive",
          )}
        >
          <CalendarIcon className="size-4 shrink-0" />
          {planHeadline(plan, today)}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="-my-1 -mr-1.5 size-8 shrink-0 text-muted-foreground max-md:size-11"
          aria-label="Edit planned dates"
          onClick={openPicker}
        >
          <PencilIcon />
        </Button>
      </div>

      {plan && (
        <DatePlanBar
          timeline={planTimeline(plan, today, {
            start: task.HasTimePlannedStart ? task.TimePlannedStart : null,
            end: task.HasTimePlannedEnd ? task.TimePlannedEnd : null,
          })}
        />
      )}

      {!plan && !task.TimeCompleted && (
        <DatePlanActions today={today} onMoveTo={moveTo} />
      )}
    </section>
  );
}
