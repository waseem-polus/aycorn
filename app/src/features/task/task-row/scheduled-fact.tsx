import { CalendarIcon } from "lucide-react";
import {
  format,
  isSameDay,
  isSameMonth,
  isToday,
  isTomorrow,
  startOfDay,
} from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { planLateness, toDatePlan } from "@/features/task/date-plan/date-plan";
import { DatePlanHoverCard } from "@/features/task/date-plan/date-plan-hover-card";
import { useDateFormat } from "@/hooks/useDateFormatter";
import { cn } from "@/lib/utils";

type Props = {
  start: string | null;
  end: string | null;
  hasStartTime: boolean;
  hasEndTime: boolean;
  overdue?: boolean;
  className?: string;
  /** When the task was completed, for the card shown on hover. */
  completed: string | null;
};

/**
 * A task's planned dates as plain text: "Today", "Dec 12", or a
 * "Dec 12–14" span, with short times ("9am") when set. Overdue reads in red, finished late in
 * the warning color. With no
 * date it is a ghost calendar ("Unscheduled" appears while the row is hovered).
 * Hovering a date shows the date plan card.
 */
export function ScheduledFact({
  start,
  end,
  hasStartTime,
  hasEndTime,
  overdue = false,
  className,
  completed,
}: Props) {
  const { toFormatted } = useDateFormat(true);

  if (start === null) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 text-xs text-muted-foreground",
              className,
            )}
          >
            <CalendarIcon
              aria-label="Unscheduled"
              className="size-4 shrink-0 opacity-60"
            />
          </span>
        </TooltipTrigger>
        <TooltipContent>Unscheduled</TooltipContent>
      </Tooltip>
    );
  }

  const formatDay = (iso: string, withTime: boolean) => {
    const date = new Date(iso);
    const day = isToday(date)
      ? "Today"
      : isTomorrow(date)
        ? "Tomorrow"
        : toFormatted(date);
    if (!withTime) return day;
    // "9am", keeping the minutes only when there are some: "9:30am".
    const time = format(date, date.getMinutes() === 0 ? "haaa" : "h:mmaaa");
    return `${day} ${time}`;
  };

  const spansDays = end !== null && !isSameDay(new Date(start), new Date(end));
  // An all-day span inside one month names the month once, with a tight dash:
  // "Dec 1–5". Every other span spaces it: "Nov 30 – Dec 3". "Today" and
  // "Tomorrow" name no month, so the other end keeps its own.
  const formatSpan = (from: string, to: string) => {
    const first = new Date(from);
    const last = new Date(to);
    const monthIsShown =
      !hasStartTime &&
      !hasEndTime &&
      isSameMonth(first, last) &&
      [first, last].every((date) => !isToday(date) && !isTomorrow(date));
    const head = formatDay(from, hasStartTime);
    return monthIsShown
      ? `${head}–${format(last, "d")}`
      : `${head} – ${formatDay(to, hasEndTime)}`;
  };

  const label = spansDays
    ? formatSpan(start, end)
    : formatDay(start, hasStartTime);

  const plan = toDatePlan(start, end, completed);
  const finishedLate =
    planLateness(plan, startOfDay(new Date())) === "finishedLate";

  const date = (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground",
        overdue && "text-destructive",
        finishedLate && "text-warning",
        className,
      )}
    >
      <CalendarIcon className="size-3.5 shrink-0" />
      {label}
    </span>
  );

  return (
    <DatePlanHoverCard
      start={start}
      end={end}
      hasStartTime={hasStartTime}
      hasEndTime={hasEndTime}
      completed={completed}
    >
      {date}
    </DatePlanHoverCard>
  );
}
