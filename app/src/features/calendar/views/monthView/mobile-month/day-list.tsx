import { Fragment, type ReactNode } from "react";
import { format, isToday } from "date-fns";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { SpanFooter } from "@/features/calendar/views/monthView/mobile-month/span-footer";
import { spanAround } from "@/features/calendar/views/monthView/mobile-month/task-days";
import { pluralize } from "@/utils/pluralize";

type Props<T> = {
  day: Date;
  /** The tasks on `day`, in the order to list them. */
  tasks: T[];
  renderRow: (task: T, footer: ReactNode) => ReactNode;
};

/** The selected day's tasks, under the month. */
export function DayList<T extends Parameters<typeof spanAround>[0]>({
  day,
  tasks,
  renderRow,
}: Props<T>) {
  const { dateField, reschedulable, renderDayCreate } = useCalendarHost();

  return (
    // Tall enough that its heading can always scroll to the top.
    <section className="mt-1 min-h-full">
      {/* A filled band, like a list view's group header. */}
      <div className="sticky top-0 z-10 flex min-h-12 items-center gap-2 bg-muted pr-3 pl-4">
        <h3 className="text-sm font-semibold">
          {isToday(day) ? "Today" : format(day, "EEE")}, {format(day, "MMM d")}
        </h3>
        <span className="flex-1 text-xs text-muted-foreground">
          {tasks.length === 0 ? "No tasks" : pluralize(tasks.length, "task")}
        </span>
        {reschedulable && renderDayCreate?.(day)}
      </div>

      {tasks.length === 0 ? (
        <Empty>
          <EmptyDescription>Nothing on this day</EmptyDescription>
        </Empty>
      ) : (
        tasks.map((task) => {
          const { before, after } = spanAround(task, day, dateField);
          return (
            <Fragment key={task.ID}>
              {renderRow(
                task,
                (before > 0 || after > 0) && (
                  <SpanFooter before={before} after={after} />
                ),
              )}
            </Fragment>
          );
        })
      )}
    </section>
  );
}
