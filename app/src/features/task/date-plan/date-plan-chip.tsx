import {
  useContext,
  useState,
  type ComponentProps,
  type RefObject,
} from "react";
import { startOfDay } from "date-fns";
import { CalendarIcon } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { TaskContext } from "@/contexts/task/TaskContext";
import { DrawerSubPage } from "@/features/drawer-pages/drawer-sub-page";
import { useDrawerSubPages } from "@/features/drawer-pages/drawer-sub-page-context";
import {
  planHeadline,
  planLateness,
  planShortLabel,
  planStatus,
  toDatePlan,
} from "@/features/task/date-plan/date-plan";
import { TaskDatePlanCard } from "@/features/task/date-plan/task-date-plan-card";
import { DatePlanMiniBar } from "@/features/task/date-plan/date-plan-chip/date-plan-mini-bar";
import { useHoverPopover } from "@/features/task/relationships/hooks/useHoverPopover";
import {
  blockerTokenClass,
  subtaskTokenClass,
  touch,
} from "@/features/task/relationships/link-token-styles";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/types";

/**
 * The date plan cut down to a header chip, shaped like the blocker and subtask
 * ones: a short countdown and a miniature timeline. Hovering shows the full
 * card and a click keeps it open; inside a phone's drawer a tap opens it as a
 * page. Hidden while the task
 * is unscheduled.
 */
export function DatePlanChip(
  props: Omit<ComponentProps<typeof TaskDatePlanCard>, "className"> & {
    onChange: (task: Task) => void;
    propertiesRef: RefObject<HTMLElement | null>;
  },
) {
  const { state: task } = useContext(TaskContext);
  const drawer = useDrawerSubPages();
  const [pageOpen, setPageOpen] = useState(false);
  const { open, onOpenChange, triggerProps, contentProps } = useHoverPopover();
  const today = startOfDay(new Date());
  const plan = toDatePlan(
    task.TimePlannedStart,
    task.TimePlannedEnd,
    task.TimeCompleted,
  );
  if (!plan) return null;

  const status = planStatus(plan, today);
  const lateness = planLateness(plan, today);

  const chip = (
    <button
      type="button"
      aria-label={`Date plan: ${planHeadline(plan, today)}`}
      className={cn(
        lateness
          ? blockerTokenClass()
          : subtaskTokenClass(status === "done" ? 1 : 0, 1),
        lateness === "finishedLate" &&
          "border-warning/40 bg-warning/10 text-warning",
        touch,
      )}
      onClick={drawer ? () => setPageOpen(true) : undefined}
    >
      <CalendarIcon className="size-3" />
      <DatePlanMiniBar plan={plan} today={today} />
      {planShortLabel(plan, today)}
    </button>
  );

  if (drawer) {
    return (
      <>
        {chip}
        <DrawerSubPage
          open={pageOpen}
          onOpenChange={setPageOpen}
          title="Date plan"
          description="The task's planned dates"
        >
          <div className="p-4">
            <TaskDatePlanCard {...props} />
          </div>
        </DrawerSubPage>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild {...triggerProps}>
        {chip}
      </PopoverTrigger>
      <PopoverContent {...contentProps} align="end" className="w-80 p-0">
        <TaskDatePlanCard {...props} className="border-0" />
      </PopoverContent>
    </Popover>
  );
}
