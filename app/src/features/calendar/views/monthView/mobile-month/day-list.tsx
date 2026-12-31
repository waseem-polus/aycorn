import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { format, isToday, isTomorrow, isYesterday } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { useCalendarHost } from "@/features/calendar/contexts/calendar-host-context";
import { SpanFooter } from "@/features/calendar/views/monthView/mobile-month/span-footer";
import { spanAround } from "@/features/calendar/views/monthView/mobile-month/task-days";
import {
  GROUP_HEADER_BAND,
  GROUP_HEADER_COUNT,
} from "@/features/views/grouping/group-header-classes";
import { useRestoredScroll } from "@/features/navigation/useRestoredScroll";
import { cn } from "@/lib/utils";
import { formatMonthDay } from "@/utils/date";

type Props<T> = {
  day: Date;
  /** The tasks on `day`, in the order to list them. */
  tasks: T[];
  renderRow: (task: T, footer: ReactNode) => ReactNode;
  /** Set to the scroll container. */
  listRef: RefObject<HTMLDivElement | null>;
};

/** The selected day's tasks, under the month. */
export function DayList<T extends Parameters<typeof spanAround>[0]>({
  day,
  tasks,
  renderRow,
  listRef,
}: Props<T>) {
  const { dateField, reschedulable, renderDayCreate } = useCalendarHost();

  const restoreScroll = useRestoredScroll("month");
  const scrollRef = useCallback(
    (element: HTMLDivElement | null) => {
      listRef.current = element;
      return restoreScroll(element);
    },
    [listRef, restoreScroll],
  );

  // Another day's list starts at its top.
  const dayKey = day.toDateString();
  const shownDay = useRef(dayKey);
  useEffect(() => {
    if (shownDay.current === dayKey) return;
    shownDay.current = dayKey;
    listRef.current?.scrollTo({ top: 0 });
  }, [dayKey, listRef]);

  const relative = isToday(day)
    ? "Today"
    : isTomorrow(day)
      ? "Tomorrow"
      : isYesterday(day)
        ? "Yesterday"
        : null;
  const create = reschedulable && renderDayCreate?.(day);

  return (
    <div className="flex min-h-0 flex-1 flex-col px-3 pb-3 sm:px-6">
      {/* Looks like one group of a grouped list view, but never collapses. */}
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border">
        <div
          className={cn(
            GROUP_HEADER_BAND,
            "min-h-12 shrink-0 pl-3",
            create ? "pr-1" : "pr-3",
          )}
        >
          <CalendarIcon className="size-4 text-muted-foreground" />
          <h3 className="flex min-w-0 flex-1 items-baseline gap-2">
            <span className="truncate text-sm font-medium">
              {formatMonthDay(day)}
            </span>
            <span className="shrink-0 text-xs font-normal text-muted-foreground">
              {format(day, "EEE")}
            </span>
            {relative && (
              <span className="shrink-0 text-xs font-normal text-muted-foreground/70">
                · {relative}
              </span>
            )}
          </h3>
          <span className={GROUP_HEADER_COUNT}>{tasks.length}</span>
          {create}
        </div>

        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        >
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
        </div>
      </section>
    </div>
  );
}
