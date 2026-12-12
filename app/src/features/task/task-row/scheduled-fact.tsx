import { CalendarIcon } from "lucide-react";
import { isSameDay, isToday, isTomorrow } from "date-fns";
import { useDateFormat } from "@/hooks/useDateFormatter";
import { cn } from "@/lib/utils";

type Props = {
  start: string | null;
  end: string | null;
  hasStartTime: boolean;
  hasEndTime: boolean;
  overdue?: boolean;
  className?: string;
};

/**
 * A task's planned dates as plain text: "Today", "Dec 12", or a
 * "Dec 12 → Dec 14" span, with times when set. Overdue reads in red. With no
 * date it is a ghost calendar ("Unscheduled" appears while the row is hovered).
 */
export function ScheduledFact({
  start,
  end,
  hasStartTime,
  hasEndTime,
  overdue = false,
  className,
}: Props) {
  const { toFormatted, toFormattedTime } = useDateFormat(true);

  if (start === null) {
    return (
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
    );
  }

  const formatDay = (iso: string, withTime: boolean) => {
    const date = new Date(iso);
    const day = isToday(date)
      ? "Today"
      : isTomorrow(date)
        ? "Tomorrow"
        : toFormatted(date);
    return withTime ? `${day} ${toFormattedTime(date)}` : day;
  };

  const spansDays = end !== null && !isSameDay(new Date(start), new Date(end));
  const label = spansDays
    ? `${formatDay(start, hasStartTime)} → ${formatDay(end, hasEndTime)}`
    : formatDay(start, hasStartTime);

  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground",
        overdue && "text-destructive",
        className,
      )}
    >
      <CalendarIcon className="size-3.5 shrink-0" />
      {label}
    </span>
  );
}
