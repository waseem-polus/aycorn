import { useContext, type RefObject } from "react";
import { flushSync } from "react-dom";
import { startOfDay } from "date-fns";
import { PencilIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskContext } from "@/contexts/task/TaskContext";
import { planStatus, toDatePlan } from "@/features/task/date-plan/date-plan";
import { DatePlanOverview } from "@/features/task/date-plan/date-plan-overview";
import { useTaskPlanDates } from "@/features/task/date-plan/hooks/useTaskPlanDates";
import { DatePlanActions } from "@/features/task/date-plan/task-date-plan-card/date-plan-actions";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/types";

/**
 * The open task's planned dates: a countdown over a timeline. An unscheduled
 * task that isn't completed gets date suggestions instead.
 */
export function TaskDatePlanCard({
  onChange,
  propertiesRef,
  revealProperties,
  className,
}: {
  onChange: (task: Task) => void;
  /** Holds the date property, whose picker the edit button opens. */
  propertiesRef: RefObject<HTMLElement | null>;
  /** Mounts the date property first, where it can be collapsed away. */
  revealProperties?: () => void;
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

  const openPicker = () => {
    if (revealProperties) flushSync(revealProperties);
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
      <DatePlanOverview
        plan={plan}
        today={today}
        times={{
          start: task.HasTimePlannedStart ? task.TimePlannedStart : null,
          end: task.HasTimePlannedEnd ? task.TimePlannedEnd : null,
        }}
        action={
          <Button
            variant="ghost"
            size="icon"
            className="-my-1 -mr-1.5 size-8 shrink-0 text-muted-foreground max-md:size-11"
            aria-label="Edit planned dates"
            onClick={openPicker}
          >
            <PencilIcon />
          </Button>
        }
      />

      {!plan && !task.TimeCompleted && (
        <DatePlanActions today={today} onMoveTo={moveTo} />
      )}
    </section>
  );
}
