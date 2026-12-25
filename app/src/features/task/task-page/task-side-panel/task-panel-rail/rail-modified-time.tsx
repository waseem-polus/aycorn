import { HistoryIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatCompactDistance } from "@/utils/format-compact-distance";
import { useDateFormat } from "@/hooks/useDateFormatter";

/**
 * When the task was last modified, at the foot of the rail: an icon over a
 * compact "9h ago", with the full date and time on hover. Display-only.
 */
export function RailModifiedTime({ date }: { date: string }) {
  const { toFormatted, toFormattedTime } = useDateFormat(false);
  if (!date) return null;

  const full = `${toFormatted(date)} ${toFormattedTime(date)}`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          aria-label={`Modified ${full}`}
          className="flex flex-col items-center gap-1 rounded-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <HistoryIcon aria-hidden className="size-3.5" />
          <span
            aria-hidden
            className="text-[0.65rem] leading-none tabular-nums"
          >
            {formatCompactDistance(new Date(date))}
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="left">Modified {full}</TooltipContent>
    </Tooltip>
  );
}
