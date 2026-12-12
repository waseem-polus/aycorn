import { ListChecksIcon } from "lucide-react";
import { SegmentedProgress } from "@/components/ui/segmented-progress";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/**
 * Compact subtask progress for task rows: a short segmented bar (one segment
 * per subtask, same colors as SubtaskProgressBar) and a fraction. The "icon"
 * variant swaps the bar for a list-check icon where width is tight.
 */
export function SubtaskProgressIndicator({
  done,
  total,
  variant = "bar",
  className,
}: {
  done: number;
  total: number;
  variant?: "bar" | "icon";
  className?: string;
}) {
  const label = `${done} of ${total} subtasks done`;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          aria-label={label}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground tabular-nums",
            className,
          )}
        >
          {variant === "bar" ? (
            <SegmentedProgress
              aria-hidden
              className="h-1.5 w-14 pointer-events-none"
              segments={[
                { count: done, className: "bg-primary" },
                {
                  count: total - done,
                  className: "bg-muted-foreground/25 dark:bg-accent",
                },
              ]}
            />
          ) : (
            <ListChecksIcon aria-hidden className="size-3.5" />
          )}
          {done}/{total}
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
