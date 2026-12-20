import type { ReactNode } from "react";
import {
  differenceInCalendarDays,
  differenceInDays,
  differenceInHours,
  differenceInMinutes,
  differenceInMonths,
  differenceInYears,
  formatDistanceToNow,
  intlFormatDistance,
  startOfDay,
} from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useDateFormat } from "@/hooks/useDateFormatter";

const formatDayOnly = (date: Date) => {
  if (differenceInCalendarDays(date, new Date()) === 0) return "today";
  return intlFormatDistance(startOfDay(date), startOfDay(new Date()), {
    numeric: "auto",
  });
};

/** "just now", "5m ago", "2d ago", "1mo ago": short enough to never need a second line. */
const formatCompactDistance = (date: Date) => {
  const now = new Date();
  const minutes = differenceInMinutes(now, date);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = differenceInHours(now, date);
  if (hours < 24) return `${hours}h ago`;
  const days = differenceInDays(now, date);
  if (days < 30) return `${days}d ago`;
  const months = Math.max(1, differenceInMonths(now, date));
  if (months < 12) return `${months}mo ago`;
  return `${differenceInYears(now, date)}y ago`;
};

export function RelativeTimeWithTooltip({
  className = "",
  date,
  excludeTime = false,
  compact = false,
  label,
}: {
  className?: string;
  date: string;
  excludeTime?: boolean;
  /** Abbreviates the unit ("2d ago") where space is tight. Ignored with `excludeTime`. */
  compact?: boolean;
  label?: ReactNode;
}) {
    const { toFormatted, toFormattedTime } = useDateFormat(false);

    if (!date) return null;

    const parsedDate = new Date(date);
    const relativeLabel = excludeTime
        ? formatDayOnly(parsedDate)
        : compact
          ? formatCompactDistance(parsedDate)
          : formatDistanceToNow(parsedDate, { addSuffix: true });

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <span className={cn("text-sm text-muted-foreground", className)}>
                    {label? <>{label} {relativeLabel}</> : relativeLabel.charAt(0).toUpperCase() + relativeLabel.slice(1)}
                </span>
            </TooltipTrigger>
            <TooltipContent>
                {excludeTime? toFormatted(date) : `${toFormatted(date)} ${toFormattedTime(date)}`}
            </TooltipContent>
        </Tooltip>
    );
}
